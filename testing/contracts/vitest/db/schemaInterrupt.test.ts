import { spawn, type ChildProcess } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// Issue #821, review of PR #839: an interrupt (Ctrl-C, SIGTERM) must remove the throwaway stack the script started,
// also while it is removing it, and must end with a non-zero exit code. A stack the script did not start is never touched.
// The scripts run against a fake `supabase` and a fake `docker`, so no container is involved.

const ROOT = process.cwd();
const SCRIPT = join(ROOT, 'scripts/db/generate-schema.mjs');

let dir: string;
let log: string;
let children: ChildProcess[] = [];

const FAKE_SUPABASE = `#!/bin/sh
echo "$@" >> "$FAKE_DIR/log"
echo "$1 $SUPABASE_PROJECT_ID" >> "$FAKE_DIR/projects"
case "$1" in
  start)
    touch "$FAKE_DIR/started"
    if [ -n "$FAKE_START_FAILS" ]; then echo "start failed" >&2; exit 1; fi
    exec sleep 5 ;;
  stop)
    n=$(cat "$FAKE_DIR/stops" 2>/dev/null || echo 0); n=$((n + 1)); echo "$n" > "$FAKE_DIR/stops"
    sleep "\${FAKE_STOP_SECONDS:-0}"
    if [ "$n" -le "\${FAKE_STOP_FAILS:-0}" ]; then echo "stop failed" >&2; exit 1; fi
    touch "$FAKE_DIR/stopped" ;;
esac
`;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'sfs-interrupt-'));
  log = join(dir, 'log');
  writeFileSync(join(dir, 'supabase'), FAKE_SUPABASE);
  writeFileSync(join(dir, 'docker'), '#!/bin/sh\nexit 0\n');
  chmodSync(join(dir, 'supabase'), 0o755);
  chmodSync(join(dir, 'docker'), 0o755);
});

afterEach(() => {
  for (const child of children) if (child.pid && child.exitCode === null) process.kill(-child.pid, 'SIGKILL');
  children = [];
  rmSync(dir, { recursive: true, force: true });
});

interface Run {
  child: ChildProcess;
  done: Promise<{ code: number | null; signal: NodeJS.Signals | null; stderr: string }>;
}

/** Runs the generator in its own process group, so a signal to the group acts like Ctrl-C in a terminal. */
function run(env: Record<string, string> = {}): Run {
  const child = spawn(process.execPath, [SCRIPT, '--out', join(dir, 'out.sql')], {
    cwd: ROOT,
    detached: true,
    env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, SUPABASE_BIN: join(dir, 'supabase'), FAKE_DIR: dir, ...env },
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  children.push(child);
  let stderr = '';
  child.stderr!.on('data', (chunk) => (stderr += chunk));
  const done = new Promise<{ code: number | null; signal: NodeJS.Signals | null; stderr: string }>((resolve) =>
    child.on('close', (code, signal) => resolve({ code, signal, stderr })),
  );
  return { child, done };
}

async function until(condition: () => boolean, what: string, ms = 20000): Promise<void> {
  const start = Date.now();
  while (!condition()) {
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
}

const lines = () => (existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n') : []);
const workdirOf = (line: string) => /--workdir (\S+)/.exec(line)?.[1];

describe('npm run db:schema: interrupts', { timeout: 20000 }, () => {
  it('SIGTERM during the build removes the stack it started and exits non-zero', async () => {
    const { child, done } = run();
    await until(() => existsSync(join(dir, 'started')), 'the fake stack to start');
    process.kill(child.pid!, 'SIGTERM');
    const result = await done;
    expect(result.code).not.toBe(0);
    expect(existsSync(join(dir, 'stopped'))).toBe(true);
    const [start, stop] = [lines().find((l) => l.startsWith('start')), lines().find((l) => l.startsWith('stop'))];
    expect(workdirOf(stop!)).toBe(workdirOf(start!));
  });

  it('Ctrl-C while the stack is being removed does not stop the removal', async () => {
    const { child, done } = run({ FAKE_STOP_SECONDS: '1' });
    await until(() => existsSync(join(dir, 'started')), 'the fake stack to start');
    process.kill(child.pid!, 'SIGTERM');
    await until(() => lines().some((l) => l.startsWith('stop')), 'the removal to begin');
    process.kill(-child.pid!, 'SIGINT'); // a terminal sends Ctrl-C to the whole process group
    const result = await done;
    expect(existsSync(join(dir, 'stopped'))).toBe(true);
    expect(result.code).not.toBe(0);
  });

  it('tries the removal again when it fails once', async () => {
    const { done } = run({ FAKE_START_FAILS: '1', FAKE_STOP_FAILS: '1' });
    const result = await done;
    expect(lines().filter((l) => l.startsWith('stop'))).toHaveLength(2);
    expect(existsSync(join(dir, 'stopped'))).toBe(true);
    expect(result.code).not.toBe(0);
  });

  it('names the project id and exits non-zero when the stack cannot be removed', async () => {
    const { done } = run({ FAKE_START_FAILS: '1', FAKE_STOP_FAILS: '9' });
    const result = await done;
    expect(result.code).not.toBe(0);
    expect(lines().filter((l) => l.startsWith('stop'))).toHaveLength(2);
    expect(result.stderr).toMatch(/could not remove the throwaway stack sfs-schema-[0-9a-f]{8}/i);
  });

  it('starts and removes only its own stack when SUPABASE_PROJECT_ID names another one', async () => {
    // The CLI lets this variable override the project id in config.toml, so `stop --no-backup` would delete that stack.
    await run({ FAKE_START_FAILS: '1', SUPABASE_PROJECT_ID: 'my-own-stack' }).done;
    const projects = readFileSync(join(dir, 'projects'), 'utf8').trim().split('\n');
    expect(projects).toEqual([expect.stringMatching(/^start sfs-schema-[0-9a-f]{8}$/), expect.stringMatching(/^stop sfs-schema-[0-9a-f]{8}$/)]);
  });

  it('removes nothing when the stack was never started', async () => {
    writeFileSync(join(dir, 'docker'), '#!/bin/sh\nexit 1\n'); // `docker info` fails: the script stops before it starts anything
    const result = await run().done;
    expect(result.code).not.toBe(0);
    expect(lines()).toEqual([]);
  });
});
