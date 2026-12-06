/**
 * Helpers for the throwaway Supabase stack that scripts/db/generate-schema.mjs builds from supabase/migrations/ (#821).
 * The stack copies supabase/config.toml but gets its own project id (own containers and volumes) and its own ports,
 * so it never touches the developer's local stack.
 */
import { createServer } from 'node:net';
import { GENERATE_COMMAND } from './schemaDump.mjs';

export const SCHEMA_FILE = 'docs/design/db-schema.sql';

const PORT_KEY = /^(\s*)(port|shadow_port|smtp_port|pop3_port|inspector_port)(\s*=\s*)\d+/;

/**
 * @param {string} toml the text of supabase/config.toml
 * @param {{ projectId: string, ports: number[] }} options one port is used per port setting in the file
 */
export function rewriteStackConfig(toml, { projectId, ports }) {
  const free = [...ports];
  let section = '';
  const lines = toml.split('\n').map((line) => {
    const header = /^\[([^\]]+)\]\s*$/.exec(line);
    if (header) section = header[1];
    if (/^project_id\s*=/.test(line)) return `project_id = "${projectId}"`;
    if (section === 'db.seed' && /^enabled\s*=/.test(line)) return 'enabled = false';
    const m = PORT_KEY.exec(line);
    if (!m) return line;
    const port = free.shift();
    if (port === undefined) throw new Error(`rewriteStackConfig needs more ports than the ${ports.length} it was given`);
    return line.replace(PORT_KEY, `$1$2$3${port}`);
  });
  return lines.join('\n');
}

/** Asks the operating system for `count` distinct free TCP ports. */
export async function pickFreePorts(count) {
  const servers = [];
  const ports = [];
  try {
    for (let i = 0; i < count; i++) {
      const server = createServer();
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(0, '127.0.0.1', resolve);
      });
      servers.push(server);
      ports.push(server.address().port);
    }
  } finally {
    await Promise.all(servers.map((server) => new Promise((resolve) => server.close(resolve))));
  }
  return ports;
}

/** What CI (and `npm run db:schema -- --check`) prints when the committed reference differs from the migrations. */
export function schemaDiffMessage(diff) {
  return [
    `${SCHEMA_FILE} is out of date: it does not match what supabase/migrations/ builds.`,
    '',
    diff.trimEnd(),
    '',
    `Run \`${GENERATE_COMMAND}\` and commit the result. The file is generated: never edit it by hand.`,
    `After a merge conflict in it, merge the migrations first and run \`${GENERATE_COMMAND}\` again.`,
    '',
  ].join('\n');
}
