/**
 * Step definitions for testing/bdd/features/cicd/schema-reference.feature (#821).
 *   @ci-contract – reads .github/workflows/ci.yml and compares schema texts (no Docker).
 *   @seed        – builds the schema in a throwaway Supabase stack (Docker; about a minute per build, cached per run)
 *                  and reads the local database (DATABASE_URL) for the storage policies.
 */
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { generateSchemaTexts } from '../../../../scripts/db/lib/generateSchema.mjs';
import { compareSchemaText, SCHEMA_FILE } from '../../../../scripts/db/lib/throwawayStack.mjs';
import type { SongBddWorld } from '../../support/world';
import { jobNames, readRepoFile, REPO_ROOT, type Workflow } from '../../../support/workflowContract';
import { seedDb } from '../../support/db';

const BUILD_TIMEOUT = 15 * 60 * 1000;

interface State {
  committed?: string;
  edited?: string;
  comparison?: { same: boolean; message: string };
  functionName?: string;
}

const states = new WeakMap<object, State>();
const state = (world: object): State => {
  let s = states.get(world);
  if (!s) states.set(world, (s = {}));
  return s;
};

// Building the schema starts a Supabase stack, so the texts are built once per run and shared by the scenarios.
let firstBuild: Promise<string> | undefined;
let secondBuild: Promise<string> | undefined;
const build = async () => (await generateSchemaTexts())[0];
const generated = () => (firstBuild ??= build());
const generatedAgain = () => (secondBuild ??= generated().then(build));

// ── Steps shared with gitflow-cicd.feature (the workflow comes from `Given the workflow "ci.yml"`) ─────────
function workflowOf(world: SongBddWorld): Workflow {
  const wf = world.ci?.workflows[0];
  assert.ok(wf, 'no workflow loaded — start the scenario with Given the workflow "…"');
  return wf;
}

Then('it defines a job {string}', function (this: SongBddWorld, job: string) {
  const wf = workflowOf(this);
  assert.ok(jobNames(wf).includes(job), `${wf.file} has no job "${job}"`);
});

Then('the {string} job runs {string}', function (this: SongBddWorld, job: string, command: string) {
  const wf = workflowOf(this);
  const steps = wf.jobs[job]?.steps ?? [];
  assert.ok(
    steps.some((step) => (step.run ?? '').includes(command)),
    `job "${job}" of ${wf.file} does not run "${command}"`,
  );
});

// ── @ci-contract ────────────────────────────────────────────────────────────
Then('a schema file that is out of date is reported with its difference and the command {string}', function (command: string) {
  const { same, message } = compareSchemaText('CREATE TABLE public.a (id int);\n', 'CREATE TABLE public.a (id int, name text);\n');
  assert.equal(same, false);
  assert.match(message, /^\+CREATE TABLE public\.a \(id int, name text\);$/m);
  assert.ok(message.includes(command), `the message does not name "${command}"`);
});

Given('the committed schema file', function () {
  state(this).committed = readRepoFile(SCHEMA_FILE);
});

Given('someone edits one line of it by hand', function () {
  const committed = state(this).committed;
  assert.ok(committed, 'no committed schema file');
  const edited = committed.replace(/^CREATE TABLE public\.(\w+) \(/m, (_all, table: string) => `CREATE TABLE public.${table}_by_hand (`);
  assert.notEqual(edited, committed, 'the file has no CREATE TABLE line to edit');
  state(this).edited = edited;
});

When('it is compared with the schema the migrations build', function () {
  const s = state(this);
  assert.ok(s.committed && s.edited, 'no schema file edited');
  // The migrations build the committed file itself: the edited file is what a developer would commit by hand.
  s.comparison = compareSchemaText(s.edited, s.committed);
});

Then('the comparison fails and shows the edited line', function () {
  const s = state(this);
  assert.ok(s.comparison);
  assert.equal(s.comparison.same, false);
  assert.match(s.comparison.message, /^-CREATE TABLE public\.\w+_by_hand \(/m);
  assert.match(s.comparison.message, /^\+CREATE TABLE public\.\w+ \(/m);
});

// ── @seed ───────────────────────────────────────────────────────────────────
function functionsDefinedByMoreThanOneMigration(): string[] {
  const dir = path.join(REPO_ROOT, 'supabase/migrations');
  const files = new Map<string, Set<string>>();
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.sql'))) {
    const sql = readRepoFile(`supabase/migrations/${file}`);
    for (const m of sql.matchAll(/create\s+(?:or\s+replace\s+)?function\s+(?:public\.)?"?(\w+)"?\s*\(/gi)) {
      files.set(m[1], (files.get(m[1]) ?? new Set()).add(file));
    }
  }
  return [...files].filter(([, set]) => set.size > 1).map(([name]) => name).sort();
}

Given('two migrations define the same function', function () {
  const names = functionsDefinedByMoreThanOneMigration();
  assert.ok(names.length > 0, 'no function is defined by more than one migration');
  state(this).functionName = names[0];
});

Given('the migrations did not change', function () {
  assert.ok(readdirSync(path.join(REPO_ROOT, 'supabase/migrations')).length > 0);
});

Given('the migrations create policies on storage.objects', async function () {
  const db = await seedDb();
  const { rows } = await db.query(`SELECT count(*)::int AS n FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects'`);
  assert.ok(rows[0].n > 0, 'the local database has no policy on storage.objects');
});

When('the schema file is generated', { timeout: BUILD_TIMEOUT }, async function () {
  await generated();
});

When('the schema file is generated twice', { timeout: 2 * BUILD_TIMEOUT }, async function () {
  await generated();
  await generatedAgain();
});

Then('it contains only the newest definition of that function', { timeout: BUILD_TIMEOUT }, async function () {
  const name = state(this).functionName;
  assert.ok(name, 'no function chosen');
  const text = await generated();
  const signatures = [...text.matchAll(/^CREATE FUNCTION public\.(\w+\(.*?\)) /gm)].map((m) => m[1]);
  const ofFunction = signatures.filter((signature) => signature.startsWith(`${name}(`));
  assert.ok(ofFunction.length > 0, `public.${name} is missing from ${SCHEMA_FILE}`);
  assert.deepEqual(ofFunction, [...new Set(ofFunction)], `public.${name} appears more than once`);
  assert.deepEqual(signatures, [...new Set(signatures)], 'a function appears more than once');
});

Then('both files are identical', { timeout: 2 * BUILD_TIMEOUT }, async function () {
  const [first, second] = [await generated(), await generatedAgain()];
  assert.ok(first.length > 1000, 'the generated file is empty');
  assert.equal(compareSchemaText(first, second).same, true);
});

Then('it contains those policies', async function () {
  const db = await seedDb();
  const { rows } = await db.query<{ policyname: string }>(
    `SELECT policyname FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' ORDER BY policyname`,
  );
  const text = await generated();
  const missing = rows.map((r) => r.policyname).filter((name) => !text.includes(`CREATE POLICY "${name}" ON storage.objects `));
  assert.deepEqual(missing, [], 'policies on storage.objects missing from the schema file');
});
