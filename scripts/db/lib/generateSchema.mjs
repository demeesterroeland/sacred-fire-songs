/**
 * Builds the schema reference docs/design/db-schema.sql from supabase/migrations/ in a throwaway Supabase stack (#821).
 * Used by scripts/db/generate-schema.mjs (`npm run db:schema`) and by the @seed scenarios of
 * testing/bdd/features/cicd/schema-reference.feature.
 *
 * The stack has its own project id and random ports, no seed data, and is removed at the end, also after a failure
 * or an interrupt. It never resets or writes to the developer's own local database.
 * Environment: SUPABASE_BIN   Supabase CLI to use (default: the one in node_modules, else `supabase` on the PATH)
 */
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatSchema } from './schemaDump.mjs';
import { pickFreePorts, rewriteStackConfig } from './throwawayStack.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
// Only the database, the auth and storage services (they create the schemas our migrations extend) and the API
// gateway they need are started.
const EXCLUDED_SERVICES = 'studio,imgproxy,edge-runtime,logflare,vector,supavisor,realtime,mailpit,postgres-meta';

// The platform grants new tables, functions and sequences to the API roles by default, and the default differs
// between Supabase image versions. Removing those defaults first makes the dump show exactly the grants our
// migrations make, the same on every image.
const CLEAR_DEFAULT_PRIVILEGES = `
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT pg_get_userbyid(d.defaclrole) AS owner,
           CASE d.defaclobjtype WHEN 'r' THEN 'TABLES' WHEN 'S' THEN 'SEQUENCES' WHEN 'f' THEN 'FUNCTIONS' WHEN 'T' THEN 'TYPES' END AS kind,
           CASE a.grantee WHEN 0 THEN 'PUBLIC' ELSE quote_ident(pg_get_userbyid(a.grantee)) END AS grantee
      FROM pg_default_acl d, LATERAL aclexplode(d.defaclacl) a
     WHERE d.defaclnamespace = 'public'::regnamespace
  LOOP
    EXECUTE format('ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public REVOKE ALL ON %s FROM %s', r.owner, r.kind, r.grantee);
  END LOOP;
END $$;
`;

function supabaseBin() {
  if (process.env.SUPABASE_BIN) return process.env.SUPABASE_BIN;
  const local = join(ROOT, 'node_modules/.bin/supabase');
  return existsSync(local) ? local : 'supabase';
}

const log = (message) => process.stderr.write(`[db:schema] ${message}\n`);

function run(command, args, { input, quiet = true } = {}) {
  const result = spawnSync(command, args, {
    input,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  if (result.error) throw new Error(`${command}: ${result.error.message}`);
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed (exit ${result.status})\n${result.stderr}${quiet ? '' : result.stdout}`);
  }
  return result.stdout;
}

/**
 * Builds the throwaway stack from supabase/migrations/, dumps it and returns the reference text.
 * @param {{ dumps?: number }} [options] `dumps` > 1 dumps the same stack several times and returns one text per dump
 *   (used to prove that the output carries nothing run-specific)
 * @returns {Promise<string[]>}
 */
export async function generateSchemaTexts({ dumps = 1 } = {}) {
  if (spawnSync('docker', ['info'], { stdio: 'ignore' }).status !== 0) {
    throw new Error('Docker is not running. The schema is built in a throwaway local Supabase stack, which needs Docker.');
  }

  const bin = supabaseBin();
  const projectId = `sfs-schema-${randomBytes(4).toString('hex')}`;
  const container = `supabase_db_${projectId}`;
  const work = mkdtempSync(join(tmpdir(), 'sfs-schema-'));
  let started = false;
  const cleanup = () => {
    if (started) spawnSync(bin, ['stop', '--no-backup', '--workdir', work], { stdio: 'ignore' });
    started = false;
    rmSync(work, { recursive: true, force: true });
  };
  const onSignal = (signal) => {
    cleanup();
    process.exit(signal === 'SIGINT' ? 130 : 143);
  };
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);

  try {
    const config = readFileSync(join(ROOT, 'supabase/config.toml'), 'utf8');
    const ports = await pickFreePorts(24);
    mkdirSync(join(work, 'supabase/migrations'), { recursive: true });
    writeFileSync(join(work, 'supabase/config.toml'), rewriteStackConfig(config, { projectId, ports }));
    if (existsSync(join(ROOT, 'docs/design/emails'))) cpSync(join(ROOT, 'docs/design/emails'), join(work, 'docs/design/emails'), { recursive: true });

    log(`starting a throwaway stack (${projectId}); the first run pulls the images`);
    started = true;
    run(bin, ['start', '--workdir', work, '-x', EXCLUDED_SERVICES]);

    run('docker', ['exec', '-i', container, 'psql', '-U', 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-f', '-'], {
      input: CLEAR_DEFAULT_PRIVILEGES,
    });

    log('applying supabase/migrations/');
    cpSync(join(ROOT, 'supabase/migrations'), join(work, 'supabase/migrations'), { recursive: true });
    run(bin, ['migration', 'up', '--workdir', work]);

    log('dumping the schema');
    return Array.from({ length: dumps }, () =>
      formatSchema(
        run('docker', [
          'exec', container, 'pg_dump', '-U', 'postgres', '--schema-only', '--no-owner',
          '--schema=public', '--schema=auth', '--schema=storage',
        ]),
      ),
    );
  } finally {
    log('removing the throwaway stack');
    cleanup();
    process.removeListener('SIGINT', onSignal);
    process.removeListener('SIGTERM', onSignal);
  }
}
