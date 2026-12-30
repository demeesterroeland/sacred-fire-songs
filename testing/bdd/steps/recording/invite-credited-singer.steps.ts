import { Given, When, Then, After } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import type pg from 'pg';
import { localPool } from '../../../../scripts/db/lib/localDatabase.mjs';

// Story 3.6.7 (#674): the concurrent @seed scenarios. They need several connections that see each other's
// data, so their fixtures are committed and removed again in the After hook below.

const DEFAULT_URL = 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';
const INSTANCE = '00000000-0000-0000-0000-000000000000';

interface ConcurrentState {
  pool?: pg.Pool;
  /** The connection of the save that is still being processed (its transaction is open). */
  open?: pg.PoolClient;
  /** The save that arrived meanwhile and the moment it finished, if it did. */
  late?: Promise<string>;
  lateDoneAt?: number;
  userIds: string[];
  takes: Array<{ owner: string; take: string }>;
  results: string[];
}

const state = new WeakMap<object, ConcurrentState>();
function getState(world: object): ConcurrentState {
  if (!state.has(world)) state.set(world, { userIds: [], takes: [], results: [] });
  return state.get(world)!;
}

function pool(world: object): pg.Pool {
  const s = getState(world);
  s.pool ??= localPool({ connectionString: process.env.DATABASE_URL ?? DEFAULT_URL, max: 12 });
  return s.pool;
}

async function songVersionId(p: pg.Pool): Promise<string> {
  const { rows } = await p.query<{ id: string }>(
    'SELECT sv.id FROM public.song_versions sv JOIN public.compositions c ON c.id = sv.composition_id WHERE c.is_public ORDER BY sv.id LIMIT 1',
  );
  if (!rows[0]) throw new Error('No seeded song version. Run: npx supabase db reset');
  return rows[0].id;
}

async function createOwner(p: pg.Pool, email: string): Promise<string> {
  const id = randomUUID();
  await p.query(
    `INSERT INTO auth.users (id, instance_id, aud, role, email, email_confirmed_at, created_at, updated_at)
     VALUES ($1, $2, 'authenticated', 'authenticated', $3, now(), now(), now())`,
    [id, INSTANCE, email],
  );
  return id;
}

async function createTake(p: pg.Pool, owner: string, email: string): Promise<string> {
  const id = randomUUID();
  await p.query(
    `INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, singer_name, singer_email, singer_can_listen)
     VALUES ($1, $2, $3, 'Take', $4, 'Ana', $5, true)`,
    [id, owner, await songVersionId(p), `${owner}/bdd-${id}.webm`, email],
  );
  return id;
}

/** What the server does after saving: the one database function that decides, on its own connection. */
async function decide(p: pg.Pool, owner: string, take: string): Promise<string> {
  const { rows } = await p.query<{ res: { outcome: string } }>(
    'SELECT public.fn_process_singer_invite($1, $2, true) AS res',
    [owner, take],
  );
  return rows[0].res.outcome;
}

After({ tags: '@concurrent' }, async function (this: object) {
  const s = getState(this);
  if (!s.pool) return;
  try {
    await s.open?.query('ROLLBACK').catch(() => undefined);
    s.open?.release();
    if (s.userIds.length > 0) {
      await s.pool.query('DELETE FROM public.singer_invitations WHERE inviter_id = ANY($1)', [s.userIds]);
      await s.pool.query('DELETE FROM public.singer_invitations WHERE email_norm LIKE $1', ['%@bdd-concurrent.example']);
      await s.pool.query('DELETE FROM public.user_recordings WHERE user_id = ANY($1)', [s.userIds]);
      await s.pool.query('DELETE FROM auth.users WHERE id = ANY($1)', [s.userIds]);
    }
  } finally {
    await s.pool.end();
    s.pool = undefined;
  }
});

Given('{int} owners each credit {string} on a take', async function (this: object, count: number, email: string) {
  const s = getState(this);
  const p = pool(this);
  // The address is made unique to this run, so a leftover record can never block it.
  const address = email.replace('@sfs.example', `-${randomUUID().slice(0, 8)}@bdd-concurrent.example`);
  for (let i = 0; i < count; i++) {
    const owner = await createOwner(p, `owner-${randomUUID()}@bdd-concurrent.example`);
    s.userIds.push(owner);
    s.takes.push({ owner, take: await createTake(p, owner, address) });
  }
});

Given('an owner credits {int} different addresses on {int} takes', async function (this: object, addresses: number, takes: number) {
  assert.equal(addresses, takes);
  const s = getState(this);
  const p = pool(this);
  const owner = await createOwner(p, `owner-${randomUUID()}@bdd-concurrent.example`);
  s.userIds.push(owner);
  for (let i = 0; i < takes; i++) {
    s.takes.push({ owner, take: await createTake(p, owner, `guest-${i}-${randomUUID().slice(0, 8)}@bdd-concurrent.example`) });
  }
});

/** A request that is still being processed: its transaction is open, so nobody else sees what it wrote. */
async function startOpenSaves(world: object, saves: Array<{ owner: string; take: string }>): Promise<string[]> {
  const s = getState(world);
  s.open = await pool(world).connect();
  await s.open.query('BEGIN');
  const outcomes: string[] = [];
  for (const save of saves) {
    const { rows } = await s.open.query<{ res: { outcome: string } }>(
      'SELECT public.fn_process_singer_invite($1, $2, true) AS res',
      [save.owner, save.take],
    );
    outcomes.push(rows[0].res.outcome);
  }
  return outcomes;
}

async function arriveMeanwhile(world: object, save: { owner: string; take: string }): Promise<void> {
  const s = getState(world);
  s.late = decide(pool(world), save.owner, save.take).then((outcome) => {
    s.lateDoneAt = Date.now();
    return outcome;
  });
  await new Promise((resolve) => setTimeout(resolve, 400));
}

When('the first save is still being processed and the second arrives', async function (this: object) {
  const s = getState(this);
  s.results = await startOpenSaves(this, [s.takes[0]]);
  await arriveMeanwhile(this, s.takes[1]);
});

When('the first {int} saves are still being processed and the sixth arrives', async function (this: object, count: number) {
  const s = getState(this);
  s.results = await startOpenSaves(this, s.takes.slice(0, count));
  await arriveMeanwhile(this, s.takes[count]);
});

Then('the second save waits for the first', async function (this: object) {
  await finishOpenSaves(this);
});

Then('the sixth save waits for them', async function (this: object) {
  await finishOpenSaves(this);
});

async function finishOpenSaves(world: object): Promise<void> {
  const s = getState(world);
  assert.equal(s.lateDoneAt, undefined, 'the late save must still be waiting while the first ones are being processed');
  await s.open!.query('COMMIT');
  s.open!.release();
  s.open = undefined;
  s.results.push(await s.late!);
}

When('all of them save at the same moment', async function (this: object) {
  const s = getState(this);
  const p = pool(this);
  await Promise.all(Array.from({ length: 12 }, () => p.query('SELECT pg_sleep(0.05)')));
  s.results = await Promise.all(s.takes.map((t) => decide(p, t.owner, t.take)));
});

Then('exactly one invitation is sent for {string}', function (this: object, email: string) {
  assert.match(email, /@/);
  const reserved = getState(this).results.filter((r) => r === 'reserved');
  assert.equal(reserved.length, 1, `outcomes: ${getState(this).results.join(', ')}`);
});

Then('the other {int} saves are kept without an invitation', function (this: object, count: number) {
  const others = getState(this).results.filter((r) => r !== 'reserved');
  assert.equal(others.length, count);
  assert.ok(others.every((r) => r === 'suppressed'), `outcomes: ${getState(this).results.join(', ')}`);
});

Then('the other save is kept without an invitation', function (this: object) {
  const others = getState(this).results.filter((r) => r !== 'reserved');
  assert.equal(others.length, 1);
  assert.ok(others.every((r) => r === 'suppressed'), `outcomes: ${getState(this).results.join(', ')}`);
});

Then('exactly {int} of them lead to an invitation or a lookup', function (this: object, max: number) {
  const handled = getState(this).results.filter((r) => r !== 'limit');
  assert.equal(handled.length, max, `outcomes: ${getState(this).results.join(', ')}`);
});

Then('the other saves are kept without any lookup', async function (this: object) {
  const s = getState(this);
  assert.equal(s.results.filter((r) => r === 'limit').length, s.takes.length - 5, `outcomes: ${s.results.join(', ')}`);
  const { rows } = await pool(this).query<{ n: number }>(
    'SELECT count(*)::int AS n FROM public.singer_invitations WHERE inviter_id = $1',
    [s.takes[0].owner],
  );
  assert.equal(rows[0].n, 5, 'the refused saves leave no record');
});
