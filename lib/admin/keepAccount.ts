import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { schedulerSecret } from '@/lib/admin/scheduler';

/**
 * The link in the e-mail with which a person keeps the account they asked to delete (Story 3.6.14, #912). Server only.
 * They cannot sign in, so the link itself is the proof: a signature over the account and the date of this one request.
 * Nothing is stored, and the link of an earlier request does not fit a later one.
 */
type Env = Record<string, string | undefined>;

/** `null` without a scheduler secret, or for a date that is none. */
function keepAccountToken(userId: string, deleteAfter: string, env: Env): string | null {
  const secret = schedulerSecret(env);
  const until = Date.parse(deleteAfter);
  if (!secret || Number.isNaN(until)) return null;
  return createHmac('sha256', secret).update(`keep-account:${userId.toLowerCase()}:${until}`).digest('hex');
}

export function keepAccountLink(origin: string | null, userId: string, deleteAfter: string, env: Env = process.env): string | null {
  const token = keepAccountToken(userId, deleteAfter, env);
  return origin && token ? `${origin}/auth/keep-account?account=${userId}&token=${token}` : null;
}

const digest = (value: string) => createHash('sha256').update(value).digest();

/** Does this token belong to this request? Compared in constant time. */
export function isKeepAccountToken(token: string, userId: string, deleteAfter: string, env: Env = process.env): boolean {
  const expected = keepAccountToken(userId, deleteAfter, env);
  return expected !== null && timingSafeEqual(digest(token), digest(expected));
}
