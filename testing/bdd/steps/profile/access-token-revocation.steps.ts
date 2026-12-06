import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import type { SongBddWorld } from '../../support/world';
import { profileIdByEmail, seedDb } from '../../support/db';

/**
 * Steps for testing/bdd/features/profile/access-token-revocation.feature (issue #801).
 *
 * Each write runs as the `authenticated` role, as through the data API, and is kept for the later
 * steps of the scenario. A database error is stored, not thrown. The scenario's transaction is
 * rolled back by testing/bdd/support/db.ts.
 */

interface RevocationState {
  adminId?: string;
  memberId: string;
  tokenId: string;
  revokedAt: Date | null;
  refusal: { code?: string; message: string } | null;
}

const states = new WeakMap<object, RevocationState>();

function state(world: SongBddWorld): RevocationState {
  const s = states.get(world);
  assert.ok(s, 'no token fixture in this scenario');
  return s;
}

async function insertToken(world: SongBddWorld, revokedAt: Date | null): Promise<void> {
  const db = await seedDb();
  const memberId = await profileIdByEmail('member@sfs.example');
  const { rows } = await db.query<{ id: string }>(
    `INSERT INTO public.personal_access_tokens
       (owner_id, name, token_hash, token_prefix, scopes, expires_at, revoked_at)
     VALUES ($1, 'Write-once', 'bdd-801-' || gen_random_uuid(), 'sfs_pat_bdd',
             ARRAY['songs:read'], now() + interval '30 days', $2)
     RETURNING id`,
    [memberId, revokedAt],
  );
  states.set(world, { memberId, tokenId: rows[0].id, revokedAt, refusal: null });
}

async function setRevokedAtAs(world: SongBddWorld, userId: string, revokedAt: Date | null): Promise<void> {
  const s = state(world);
  const db = await seedDb();
  await db.query('SAVEPOINT revocation_write');
  try {
    await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [
      JSON.stringify({ sub: userId, role: 'authenticated' }),
    ]);
    await db.query('SET LOCAL ROLE authenticated');
    const result = await db.query('UPDATE public.personal_access_tokens SET revoked_at = $1 WHERE id = $2', [
      revokedAt,
      s.tokenId,
    ]);
    // Row-level security can silently filter the row; that would not prove anything about the rule.
    assert.equal(result.rowCount, 1, 'the update did not reach the token row');
    await db.query('RESET ROLE');
    await db.query(`SELECT set_config('request.jwt.claims', '', true)`);
    await db.query('RELEASE SAVEPOINT revocation_write');
  } catch (error) {
    await db.query('ROLLBACK TO SAVEPOINT revocation_write');
    if (error instanceof assert.AssertionError) throw error;
    const { code, message } = error as { code?: string; message: string };
    s.refusal = { code, message };
  }
}

async function storedRevokedAt(world: SongBddWorld): Promise<Date | null> {
  const db = await seedDb();
  const { rows } = await db.query<{ revoked_at: Date | null }>(
    'SELECT revoked_at FROM public.personal_access_tokens WHERE id = $1',
    [state(world).tokenId],
  );
  return rows[0].revoked_at;
}

const yesterday = () => new Date(Date.now() - 24 * 60 * 60 * 1000);

Given('a member with a revoked personal access token', async function (this: SongBddWorld) {
  await insertToken(this, yesterday());
});

Given('a member with an active personal access token', async function (this: SongBddWorld) {
  await insertToken(this, null);
});

Given("an admin and another member's revoked token", async function (this: SongBddWorld) {
  await insertToken(this, yesterday());
  state(this).adminId = await profileIdByEmail('admin@sfs.example');
});

When('the member sets "revoked_at" back to null through the data API', async function (this: SongBddWorld) {
  await setRevokedAtAs(this, state(this).memberId, null);
});

When('the member revokes it with a "revoked_at" in the future', async function (this: SongBddWorld) {
  await setRevokedAtAs(this, state(this).memberId, new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
});

When('the admin sets "revoked_at" back to null', async function (this: SongBddWorld) {
  const { adminId } = state(this);
  assert.ok(adminId, 'no admin in this scenario');
  await setRevokedAtAs(this, adminId, null);
});

Then('the update is refused', function (this: SongBddWorld) {
  const { refusal } = state(this);
  assert.ok(refusal, 'expected the database to refuse the update, but it was accepted');
  assert.equal(refusal.code, '42501');
  assert.equal(refusal.message, 'Revocation of a personal access token is final');
});

Then('the token is still revoked', async function (this: SongBddWorld) {
  assert.deepEqual(await storedRevokedAt(this), state(this).revokedAt);
});

Then('the token is revoked as of now, or the update is refused', async function (this: SongBddWorld) {
  // The design (#801) stamps now() on the server; a first revoke must never be refused.
  assert.equal(state(this).refusal, null, 'a first revoke was refused');
  const db = await seedDb();
  const { rows } = await db.query<{ now: Date }>('SELECT now() AS now');
  // now() is the transaction time, so a server-set value is exactly equal.
  assert.deepEqual(await storedRevokedAt(this), rows[0].now);
});
