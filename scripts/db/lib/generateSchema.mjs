/**
 * Builds the schema reference docs/design/db-schema.sql from supabase/migrations/ in a throwaway Supabase stack (#821).
 * Used by scripts/db/generate-schema.mjs (`npm run db:schema`) and by the @seed scenarios of
 * testing/bdd/features/cicd/schema-reference.feature.
 *
 * The stack has its own project id and random ports, no seed data, and is removed at the end, also after a failure
 * or an interrupt. It never resets or writes to the developer's own local database.
 * Environment: SUPABASE_BIN   Supabase CLI to use (default: the one in node_modules, else `supabase` on the PATH)
 */
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATALOG_QUERY, findUnreportedChanges, reportedExtras } from './schemaCoverage.mjs';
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

/** The failure when a migration changes something the file cannot show. */
function unreportedMessage(changes) {
  return [
    'The migrations change objects that docs/design/db-schema.sql cannot show, so the file would not notice them:',
    ...changes.map((change) => `  - ${change}`),
    '',
    'The file shows the schema public, our policies and triggers on auth and storage, and the extensions and storage',
    'buckets the migrations create. Teach scripts/db/lib/schemaDump.mjs to show the new kind of object, or keep the',
    'migration to what the file covers.',
  ].join('\n');
}

function supabaseBin() {
  if (process.env.SUPABASE_BIN) return process.env.SUPABASE_BIN;
  const local = join(ROOT, 'node_modules/.bin/supabase');
  return existsSync(local) ? local : 'supabase';
}

const log = (message) => process.stderr.write(`[db:schema] ${message}\n`);

/** Child processes that are running now: an interrupt stops them. */
const active = new Set();

/**
 * Runs a command and resolves with its stdout. Asynchronous on purpose: a synchronous call would hold back every
 * signal until the child ends, so Ctrl-C and SIGTERM could not remove the stack in time.
 */
function run(command, args, { input, env } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { env, stdio: ['pipe', 'pipe', 'pipe'] });
    active.add(child);
    const out = [];
    const err = [];
    child.stdout.on('data', (chunk) => out.push(chunk));
    child.stderr.on('data', (chunk) => err.push(chunk));
    child.stdin.on('error', () => {}); // the child may end before it has read all of the input
    child.stdin.end(input);
    child.on('error', (error) => {
      active.delete(child);
      reject(new Error(`${command}: ${error.message}`));
    });
    child.on('close', (code, signal) => {
      active.delete(child);
      if (code === 0) return resolve(Buffer.concat(out).toString('utf8'));
      const how = signal ? `signal ${signal}` : `exit ${code}`;
      reject(new Error(`${command} ${args.join(' ')} failed (${how})\n${Buffer.concat(err).toString('utf8')}${Buffer.concat(out).toString('utf8').slice(-2000)}`));
    });
  });
}

/**
 * `supabase stop` in a process group of its own: Ctrl-C in a terminal goes to the whole foreground group, and it must
 * not kill the command that removes the stack. Resolves with true when the stop succeeded.
 */
function stopStack(bin, work, env) {
  return new Promise((resolve) => {
    const child = spawn(bin, ['stop', '--no-backup', '--workdir', work], { detached: true, env, stdio: 'ignore' });
    child.on('error', () => resolve(false));
    child.on('close', (code) => resolve(code === 0));
  });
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
  // The CLI lets SUPABASE_PROJECT_ID override the id in config.toml. Always our own id: with the id of another local stack
  // exported in the shell, the removal at the end would delete that stack and its data.
  const env = { ...process.env, SUPABASE_PROJECT_ID: projectId };
  const work = mkdtempSync(join(tmpdir(), 'sfs-schema-'));
  let started = false;
  let interrupted = null;

  // An interrupt stops what runs now; the cleanup below then removes the stack. The handlers stay in place during the
  // cleanup, so a second Ctrl-C cannot cut it short. Only a stack this run started is ever stopped.
  const onSignal = (signal) => {
    if (interrupted) return;
    interrupted = signal;
    for (const child of active) child.kill('SIGTERM');
  };
  const step = (command, args, options) => {
    if (interrupted) return Promise.reject(new Error(`interrupted by ${interrupted}`));
    return run(command, args, { ...options, env });
  };
  process.on('SIGINT', onSignal);
  process.on('SIGTERM', onSignal);

  let failure = null;
  let texts;
  try {
    const config = readFileSync(join(ROOT, 'supabase/config.toml'), 'utf8');
    const ports = await pickFreePorts(24);
    mkdirSync(join(work, 'supabase/migrations'), { recursive: true });
    writeFileSync(join(work, 'supabase/config.toml'), rewriteStackConfig(config, { projectId, ports }));
    if (existsSync(join(ROOT, 'docs/design/emails'))) cpSync(join(ROOT, 'docs/design/emails'), join(work, 'docs/design/emails'), { recursive: true });

    log(`starting a throwaway stack (${projectId}); the first run pulls the images`);
    started = true;
    await step(bin, ['start', '--workdir', work, '-x', EXCLUDED_SERVICES]);

    await step('docker', ['exec', '-i', container, 'psql', '-U', 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-f', '-'], {
      input: CLEAR_DEFAULT_PRIVILEGES,
    });

    // What the stack has before our migrations: the baseline for "what do the migrations change that the file cannot show".
    const dumpSchemas = () =>
      step('docker', ['exec', container, 'pg_dump', '-U', 'postgres', '--schema-only', '--no-owner', '--schema=public', '--schema=auth', '--schema=storage']);
    const catalog = async () => JSON.parse(await step('docker', ['exec', container, 'psql', '-U', 'postgres', '-d', 'postgres', '-X', '-At', '-c', CATALOG_QUERY]));
    const baselineDump = await dumpSchemas();
    const before = await catalog();

    log('applying supabase/migrations/');
    cpSync(join(ROOT, 'supabase/migrations'), join(work, 'supabase/migrations'), { recursive: true });
    await step(bin, ['migration', 'up', '--workdir', work]);

    log('dumping the schema');
    const after = await catalog();
    texts = [];
    for (let i = 0; i < dumps; i++) {
      const dump = await dumpSchemas();
      if (i === 0) {
        const unreported = findUnreportedChanges({ baselineDump, finalDump: dump, before, after });
        if (unreported.length > 0) throw new Error(unreportedMessage(unreported));
      }
      texts.push(formatSchema(dump, reportedExtras(before, after)));
    }
  } catch (error) {
    failure = error;
  }

  log('removing the throwaway stack');
  let removed = true;
  if (started) removed = (await stopStack(bin, work, env)) || (await stopStack(bin, work, env));
  rmSync(work, { recursive: true, force: true });
  process.removeListener('SIGINT', onSignal);
  process.removeListener('SIGTERM', onSignal);

  if (!removed) {
    log(`could not remove the throwaway stack ${projectId}; remove it with: ${bin} stop --no-backup --project-id ${projectId}`);
    throw Object.assign(new Error(`could not remove the throwaway stack ${projectId}${failure ? ` (after: ${failure.message})` : ''}`), { exitCode: 1 });
  }
  if (interrupted) throw Object.assign(new Error(`interrupted by ${interrupted}; the throwaway stack was removed`), { exitCode: interrupted === 'SIGINT' ? 130 : 143 });
  if (failure) throw failure;
  return texts;
}
