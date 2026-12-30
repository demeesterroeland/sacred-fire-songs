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

// ── Check names per event (#944 review B1) ─────────────────────────────────────────────────────────────────────────

/** The `github` context of one event, as far as job names read it. */
export interface EventContext {
  event_name: string;
  ref: string;
  base_ref: string;
  event: Record<string, unknown>;
}

type ExprValue = string | number | boolean | null | Record<string, unknown>;

/** GitHub expression truthiness: false, 0, -0, '', null and NaN are falsy. */
function truthy(v: ExprValue): boolean {
  return !(v === false || v === null || v === '' || v === 0 || (typeof v === 'number' && Number.isNaN(v)));
}

function toNumber(v: ExprValue): number {
  if (v === null) return 0;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return v.trim() === '' ? 0 : Number(v);
  return Number.NaN;
}

/** GitHub `==`: same type compares directly (strings ignore case), different types compare as numbers. */
function looseEquals(a: ExprValue, b: ExprValue): boolean {
  if (typeof a === 'string' && typeof b === 'string') return a.toLowerCase() === b.toLowerCase();
  if (typeof a === typeof b && (a === null || typeof a !== 'object')) return a === b;
  if (typeof a === 'object' && a !== null) return a === b;
  return toNumber(a) === toNumber(b);
}

/**
 * Evaluates the subset of the GitHub Actions expression language that job names use: string, number, boolean and null
 * literals, `github.…` property paths, `!`, `==`, `!=`, `&&`, `||` and parentheses. Anything else throws, so a new
 * construct in a job name fails the contract instead of being guessed.
 */
export function evaluateExpression(expr: string, github: EventContext): ExprValue {
  const tokens = expr.match(/'(?:[^']|'')*'|==|!=|&&|\|\||[!()]|[A-Za-z_][A-Za-z0-9_.-]*|-?\d+(?:\.\d+)?|\S/g) ?? [];
  let i = 0;
  const peek = () => tokens[i];
  const next = () => tokens[i++];
  const lookup = (pathExpr: string): ExprValue => {
    const [root, ...rest] = pathExpr.split('.');
    if (root !== 'github') throw new Error(`unsupported context "${root}" in "${expr}"`);
    let cur: unknown = github;
    for (const key of rest) cur = cur && typeof cur === 'object' ? (cur as Record<string, unknown>)[key] : undefined;
    return (cur ?? null) as ExprValue;
  };
  const primary = (): ExprValue => {
    const t = next();
    if (t === undefined) throw new Error(`unexpected end of "${expr}"`);
    if (t === '(') {
      const v = or();
      if (next() !== ')') throw new Error(`missing ) in "${expr}"`);
      return v;
    }
    if (t === '!') return !truthy(primary());
    if (t.startsWith("'")) return t.slice(1, -1).replace(/''/g, "'");
    if (t === 'true' || t === 'false') return t === 'true';
    if (t === 'null') return null;
    if (/^-?\d/.test(t)) return Number(t);
    if (/^[A-Za-z_]/.test(t)) {
      if (peek() === '(') throw new Error(`function call "${t}()" is not supported in a job name: "${expr}"`);
      return lookup(t);
    }
    throw new Error(`unexpected token "${t}" in "${expr}"`);
  };
  const comparison = (): ExprValue => {
    let left = primary();
    while (peek() === '==' || peek() === '!=') {
      const op = next();
      const right = primary();
      left = op === '==' ? looseEquals(left, right) : !looseEquals(left, right);
    }
    return left;
  };
  const and = (): ExprValue => {
    let left = comparison();
    while (peek() === '&&') {
      next();
      const right = comparison();
      left = truthy(left) ? right : left;
    }
    return left;
  };
  const or = (): ExprValue => {
    let left = and();
    while (peek() === '||') {
      next();
      const right = and();
      left = truthy(left) ? left : right;
    }
    return left;
  };
  const value = or();
  if (i !== tokens.length) throw new Error(`unexpected "${tokens[i]}" in "${expr}"`);
  return value;
}

/** A string with `${{ … }}` parts, the way GitHub renders it. */
export function renderTemplate(template: string, github: EventContext): string {
  return template.replace(/\$\{\{([\s\S]*?)\}\}/g, (_, expr: string) => {
    const v = evaluateExpression(expr, github);
    return v === null ? '' : String(v);
  });
}

/**
 * The check name a job reports for an event: its `name` (rendered) or its id. A matrix job reports one check per
 * combination, `<name> (<values>)`, so it never carries a plain required name; it is returned with a ` (matrix)`
 * suffix. GitHub creates the check run also when the job is skipped, under this name.
 */
export function checkNameFor(jobId: string, job: WorkflowJob & { strategy?: { matrix?: unknown } }, github: EventContext): string {
  const base = job.name === undefined ? jobId : renderTemplate(String(job.name), github);
  return job.strategy?.matrix ? `${base} (matrix)` : base;
}

/** One `github` context per event a workflow can run on, with the variations job names may read. */
export function eventContexts(wf: Workflow): { label: string; github: EventContext }[] {
  const contexts: { label: string; github: EventContext }[] = [];
  const pr = (base: string, draft: boolean): EventContext => ({
    event_name: 'pull_request',
    ref: 'refs/pull/1/merge',
    base_ref: base,
    event: { pull_request: { draft, number: 1, head: { repo: { fork: false } } } },
  });
  const branchEvent = (name: string, branch: string): EventContext => ({
    event_name: name,
    ref: `refs/heads/${branch}`,
    base_ref: '',
    event: {},
  });
  for (const event of Object.keys(wf.on)) {
    if (event === 'pull_request' || event === 'pull_request_target') {
      for (const base of ['develop', 'main']) {
        for (const draft of [false, true]) {
          contexts.push({ label: `pull_request into ${base}${draft ? ' (draft)' : ''}`, github: { ...pr(base, draft), event_name: event } });
        }
      }
    } else {
      for (const branch of ['develop', 'main']) contexts.push({ label: `${event} on ${branch}`, github: branchEvent(event, branch) });
    }
  }
  return contexts;
}

/**
 * The check name of a job that is skipped by its job-level `if`. GitHub does not evaluate the name expression of a
 * skipped job: the check shows the expression text without `${{ }}` (seen live on #945:
 * "github.event_name == 'pull_request' && … || 'e2e-release gate (…)'"). A name without an expression, or no name
 * (the job id), is used as is, and a skipped required check counts as passing.
 */
export function skippedCheckNameFor(jobId: string, job: WorkflowJob): string {
  if (job.name === undefined) return jobId;
  return String(job.name).replace(/\$\{\{([\s\S]*?)\}\}/g, (_, expr: string) => expr.trim());
}
