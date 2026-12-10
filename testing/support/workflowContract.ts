/**
 * Workflow contract helpers for the Gitflow CI/CD migration (Epic 5.1).
 *
 * Reads `.github/workflows/*.yml` (and other repo files) as data so that
 * Vitest contract tests and the Cucumber `ci` profile
 * (testing/bdd/features/cicd/gitflow-cicd.feature, @ci-contract) can assert the shape of
 * the pipeline without running GitHub Actions.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parse } from 'yaml';

export const REPO_ROOT = path.resolve(__dirname, '../..');
export const WORKFLOW_DIR = path.join(REPO_ROOT, '.github/workflows');

type Dict = Record<string, unknown>;

export interface WorkflowStep {
  id?: string;
  name?: string;
  uses?: string;
  run?: string;
  with?: Dict;
  env?: Dict;
  if?: string;
  'continue-on-error'?: boolean;
}

export interface WorkflowJob {
  name?: string;
  needs?: string | string[];
  environment?: string | { name: string };
  permissions?: unknown;
  steps?: WorkflowStep[];
  uses?: string;
  if?: string;
  env?: Dict;
}

export interface Workflow {
  file: string;
  raw: string;
  name?: string;
  on: Dict;
  permissions?: unknown;
  env?: Dict;
  jobs: Record<string, WorkflowJob>;
}

export function workflowExists(file: string, dir = WORKFLOW_DIR): boolean {
  return existsSync(path.join(dir, file));
}

export function loadWorkflow(file: string, dir = WORKFLOW_DIR): Workflow {
  const full = path.join(dir, file);
  if (!existsSync(full)) {
    throw new Error(`Workflow ${file} does not exist in ${path.relative(REPO_ROOT, dir) || dir}`);
  }
  const raw = readFileSync(full, 'utf8');
  return parseWorkflow(file, raw);
}

export function parseWorkflow(file: string, raw: string): Workflow {
  const doc = (parse(raw) ?? {}) as Dict;
  return {
    file,
    raw,
    name: doc.name as string | undefined,
    on: normalizeTriggers(doc.on),
    permissions: doc.permissions,
    env: doc.env as Dict | undefined,
    jobs: (doc.jobs ?? {}) as Record<string, WorkflowJob>,
  };
}

export function listWorkflows(dir = WORKFLOW_DIR): string[] {
  return readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)).sort();
}

/** `on: push` / `on: [push, pull_request]` / `on: {push: …}` → object form. */
export function normalizeTriggers(on: unknown): Dict {
  if (typeof on === 'string') return { [on]: null };
  if (Array.isArray(on)) return Object.fromEntries(on.map((e) => [String(e), null]));
  return (on ?? {}) as Dict;
}

export function hasTrigger(wf: Workflow, event: string): boolean {
  return Object.prototype.hasOwnProperty.call(wf.on, event);
}

/** Branch filter for an event; `null` means "no filter" (all branches). */
export function triggerBranches(wf: Workflow, event: string): string[] | null {
  if (!hasTrigger(wf, event)) throw new Error(`${wf.file} has no "${event}" trigger`);
  const cfg = wf.on[event] as Dict | null;
  if (!cfg || cfg.branches === undefined) return null;
  return ([] as string[]).concat(cfg.branches as string[]);
}

export function triggersOnBranch(wf: Workflow, event: string, branch: string): boolean {
  if (!hasTrigger(wf, event)) return false;
  const branches = triggerBranches(wf, event);
  if (branches === null) return true;
  return branches.some((pattern) => globMatch(pattern, branch));
}

export function triggersOnAllBranches(wf: Workflow, event: string): boolean {
  if (!hasTrigger(wf, event)) return false;
  const branches = triggerBranches(wf, event);
  return branches === null || branches.includes('**');
}

export function triggerTypes(wf: Workflow, event: string): string[] {
  const cfg = wf.on[event] as Dict | null;
  if (!cfg || cfg.types === undefined) return [];
  return ([] as string[]).concat(cfg.types as string[]);
}

/** GitHub branch-filter glob: `*` matches within a segment, `**` across segments. */
export function globMatch(pattern: string, value: string): boolean {
  const re = pattern
    .split('**')
    .map((part) => part.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*'))
    .join('.*');
  return new RegExp(`^${re}$`).test(value);
}

export function jobNames(wf: Workflow): string[] {
  return Object.keys(wf.jobs);
}

export function jobEnvironment(job: WorkflowJob): string | undefined {
  if (!job.environment) return undefined;
  return typeof job.environment === 'string' ? job.environment : job.environment.name;
}

export function usesEnvironment(wf: Workflow, env: string): boolean {
  return Object.values(wf.jobs).some((j) => jobEnvironment(j) === env);
}

export function allSteps(wf: Workflow): WorkflowStep[] {
  return Object.values(wf.jobs).flatMap((j) => j.steps ?? []);
}

export function runScripts(wf: Workflow): string[] {
  return allSteps(wf)
    .map((s) => s.run)
    .filter((r): r is string => typeof r === 'string');
}

export function runsCommand(wf: Workflow, needle: string): boolean {
  return runScripts(wf).some((r) => r.includes(needle));
}

/** Index of the first step (over all jobs, in order) whose `run` contains `needle`; -1 if none. */
export function stepIndex(wf: Workflow, needle: string): number {
  return allSteps(wf).findIndex((s) => (s.run ?? '').includes(needle) || (s.uses ?? '').includes(needle));
}

/** Third-party action refs (`owner/repo@ref`), excluding local (`./…`) and `docker://`. */
export function actionRefs(wf: Workflow): string[] {
  const refs = [
    ...allSteps(wf).map((s) => s.uses),
    ...Object.values(wf.jobs).map((j) => j.uses),
  ];
  return refs.filter((u): u is string => !!u && !u.startsWith('./') && !u.startsWith('docker://'));
}

export function isPinnedToSha(ref: string): boolean {
  return /@[0-9a-f]{40}$/.test(ref);
}

export function readRepoFile(rel: string): string {
  return readFileSync(path.join(REPO_ROOT, rel), 'utf8');
}

export function readRepoJson<T = unknown>(rel: string): T {
  return JSON.parse(readRepoFile(rel)) as T;
}

export function readRepoYaml<T = unknown>(rel: string): T {
  return parse(readRepoFile(rel)) as T;
}

export function repoFileExists(rel: string): boolean {
  return existsSync(path.join(REPO_ROOT, rel));
}

export function listRepoFiles(relDir: string, pattern: RegExp): string[] {
  const dir = path.join(REPO_ROOT, relDir);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => pattern.test(f));
}

/** True when `npm [run] <name>` in package.json references `target` directly or via vitest.config.ts projects. */
export function npmScriptRuns(scriptName: string, target: string): boolean {
  const pkg = readRepoJson<{ scripts?: Record<string, string> }>('package.json');
  const cmd = pkg.scripts?.[scriptName] ?? '';
  if (cmd.includes(target)) return true;
  if (/\bvitest\b/.test(cmd) && repoFileExists('vitest.config.ts')) {
    return readRepoFile('vitest.config.ts').includes(target);
  }
  return false;
}

/**
 * The `run:` of every "Classify the change" step (smart CI gating, #934). It runs the classifier of the
 * base commit (the first parent of the checked-out commit), never the copy the change itself brings, so
 * a pull request cannot classify itself as documentation. On a pull request it first checks that the
 * checkout is the merge commit of that pull request. No copy at the base, or any doubt, gives no
 * output: every heavy step then runs.
 */
export const CHANGED_SCOPE_RUN = [
  '# The classifier of the base commit, never the copy this change brings (#934). On a pull request HEAD must be',
  '# its merge commit: first parent the base, second parent the head. No copy at the base or any doubt gives no',
  '# output, and every heavy step then runs.',
  'if [ "$EVENT_NAME" != pull_request ] || { [ -n "$PR_HEAD_SHA" ] && [ "$(git rev-parse -q --verify \'HEAD^2\' || true)" = "$PR_HEAD_SHA" ]; }; then',
  '  if git show \'HEAD^1:scripts/cicd/lib/changedScope.mjs\' > "$RUNNER_TEMP/changedScope.mjs"; then',
  '    node "$RUNNER_TEMP/changedScope.mjs" || echo \'::warning::The change classifier failed: every heavy step runs.\'',
  '  fi',
  'fi',
  '',
].join('\n');

export interface StepRun {
  status: number | null;
  stdout: string;
  stderr: string;
}

/**
 * Runs the `run:` script of a workflow step the way GitHub runs it on Linux (`bash -eo pipefail`), with only the
 * given environment plus PATH. `binDir` goes first on PATH, for stub commands such as `gh`. `GITHUB_OUTPUT` points
 * at a temporary file; its `key=value` lines come back as `outputs`.
 */
export function runStepScript(
  script: string,
  env: Record<string, string>,
  binDir?: string,
): StepRun & { outputs: Record<string, string> } {
  const dir = mkdtempSync(path.join(tmpdir(), 'step-'));
  const output = path.join(dir, 'output');
  writeFileSync(output, '');
  try {
    const result = spawnSync('bash', ['--noprofile', '--norc', '-eo', 'pipefail', '-c', script], {
      env: {
        PATH: binDir ? `${binDir}${path.delimiter}${process.env.PATH ?? ''}` : (process.env.PATH ?? ''),
        GITHUB_OUTPUT: output,
        ...env,
      },
      encoding: 'utf8',
    });
    const outputs = Object.fromEntries(
      readFileSync(output, 'utf8')
        .split('\n')
        .filter((line) => line.includes('='))
        .map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]),
    );
    return { status: result.status, stdout: result.stdout, stderr: result.stderr, outputs };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** A temporary directory with executable stub commands (name → bash body), for `runStepScript`'s `binDir`. */
export function stubCommands(commands: Record<string, string>): { dir: string; cleanup: () => void } {
  const dir = mkdtempSync(path.join(tmpdir(), 'stub-bin-'));
  for (const [name, body] of Object.entries(commands)) {
    writeFileSync(path.join(dir, name), `#!/usr/bin/env bash\n${body}\n`, { mode: 0o755 });
  }
  return { dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}
