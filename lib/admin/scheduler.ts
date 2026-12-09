import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * The secret of the scheduler that starts the daily runs: deleting accounts (Story 3.6.14, #912) and cleaning up
 * recording files (Story 7.1.14, #753). Server only. Without it no account would ever be deleted, so the app then does
 * not offer to delete accounts either.
 */

type Env = Record<string, string | undefined>;

const MIN_LENGTH = 32;

export function schedulerSecret(env: Env): string | null {
  const secret = env.CRON_SECRET?.trim() ?? '';
  return secret.length >= MIN_LENGTH ? secret : null;
}

/** Can the scheduler start a run on this server? */
export function schedulerReady(env: Env = process.env): boolean {
  return schedulerSecret(env) !== null && !!env.SUPABASE_SECRET_KEY?.trim();
}

export const accountDeletionEnabled = schedulerReady;

const digest = (value: string) => createHash('sha256').update(value).digest();

/** Is this `Authorization` header `Bearer <CRON_SECRET>`? Compared in constant time. */
export function isSchedulerRequest(authorization: string | null, env: Env = process.env): boolean {
  const secret = schedulerSecret(env);
  return secret !== null && timingSafeEqual(digest(authorization ?? ''), digest(`Bearer ${secret}`));
}
