/**
 * Story 3.6.7 (#674): an in-memory world for `saveSingerAttribution` (lib/singers/singerInvite.ts):
 * one signed-in owner, one take, a fake database function that answers like the real one, a fake mailer.
 * Shared by the Vitest tests and the @unit steps of testing/bdd/features/recording/invite-credited-singer.feature.
 * The real database functions are covered by supabase/tests/database/invite_credited_singer.test.sql and the @seed scenarios.
 */
import { DEFAULT_LOCALE } from '@/lib/i18n';
import type { SingerAttributionDeps } from '@/lib/singers/singerInvite';

export const OWNER_ID = 'owner-0000-0000-0000-000000000001';
export const TAKE_ID = 'take-0000-0000-0000-000000000001';

export interface SentMail {
  /** An address object, never a string a mail library would parse as a list of recipients. */
  to: string | { name: string; address: string };
  subject: string;
  text: string;
  html: string;
}

export interface WorldOptions {
  signedIn?: boolean;
  suspended?: boolean;
  /** The profile the take is linked to in the database right now (what the dialog may not have seen). */
  storedProfileId?: string | null;
  /** What the secret-key function answers. */
  processResult?: Record<string, unknown>;
  processError?: boolean;
  noAdminClient?: boolean;
  smtp?: boolean;
  siteUrl?: string | null;
  /**
   * throws: the server refused the recipient (EENVELOPE); refused: an SMTP reply 550; unreachable: nobody
   * answered the connection; hangs: nothing ever returns; afterConnect / unknown: the connection broke
   * after the conversation had started, so nobody knows whether the mail went out.
   */
  mailFails?: 'throws' | 'refused' | 'unreachable' | 'hangs' | 'afterConnect' | 'unknown' | false;
  /** The first N calls of fn_finish_singer_invite fail (the status update is lost). */
  finishFailures?: number;
  sendTimeoutMs?: number;
  /** Ending the share with the singer fails (Story 4.6.12, #892). */
  endShareFails?: boolean;
}

export function makeWorld(options: WorldOptions = {}) {
  const o = { signedIn: true, suspended: false, storedProfileId: null, smtp: true, siteUrl: 'https://songs.example.org', mailFails: false, ...options } as Required<
    Pick<WorldOptions, 'signedIn' | 'suspended' | 'smtp' | 'mailFails'>
  > &
    WorldOptions;
  const take = {
    id: TAKE_ID,
    user_id: OWNER_ID,
    singer_profile_id: (o.storedProfileId ?? null) as string | null,
    singer_name: null as string | null,
    singer_email: null as string | null,
  };
  const world = {
    take,
    sent: [] as SentMail[],
    rpcCalls: [] as Array<{ fn: string; args: Record<string, unknown> }>,
    updates: [] as Array<Record<string, unknown>>,
    logs: [] as string[],
    endedShares: [] as Array<{ recordingId: string; profileId: string }>,
  };

  let finishCalls = 0;
  const deps: SingerAttributionDeps = {
    user: o.signedIn ? { id: OWNER_ID } : null,
    isSuspended: async () => o.suspended,
    updateTake: async ({ recordingId, userId, expectedProfileId, patch }) => {
      if (recordingId !== take.id || userId !== take.user_id) return { updated: 0, error: false };
      if (take.singer_profile_id !== expectedProfileId) return { updated: 0, error: false };
      world.updates.push(patch);
      take.singer_profile_id = patch.singer_profile_id;
      take.singer_name = patch.singer_name;
      if (patch.singer_email !== undefined) take.singer_email = patch.singer_email;
      return { updated: 1, error: false };
    },
    endShare: async (recordingId, profileId) => {
      if (o.endShareFails) return false;
      world.endedShares.push({ recordingId, profileId });
      return true;
    },
    takeExists: async (recordingId, userId) => recordingId === take.id && userId === take.user_id,
    admin: o.noAdminClient
      ? null
      : {
          rpc: async (fn, args) => {
            world.rpcCalls.push({ fn, args });
            if (fn === 'fn_process_singer_invite') {
              if (o.processError) return { data: null, error: { code: '57014' } };
              return { data: o.processResult ?? { outcome: 'none' }, error: null };
            }
            if (fn === 'fn_finish_singer_invite' && finishCalls++ < (o.finishFailures ?? 0)) return { data: null, error: { code: '57014' } };
            return { data: null, error: null };
          },
        },
    smtpConfigured: o.smtp,
    signUpLink: async () => (o.siteUrl === null ? null : `${o.siteUrl}/auth/sign-up`),
    sendMail: async (mail) => {
      if (o.mailFails === 'throws') throw Object.assign(new Error(`550 mailbox ${mail.to} unavailable`), { code: 'EENVELOPE' });
      if (o.mailFails === 'refused') throw Object.assign(new Error('Message rejected'), { code: 'EENVELOPE', responseCode: 550, command: 'RCPT TO' });
      if (o.mailFails === 'unreachable') throw Object.assign(new Error('connect refused'), { code: 'ESOCKET', command: 'CONN', syscall: 'connect', errno: -111 });
      if (o.mailFails === 'afterConnect') throw Object.assign(new Error('Connection timeout'), { code: 'ETIMEDOUT', command: 'DATA' });
      if (o.mailFails === 'unknown') throw new Error('something broke');
      if (o.mailFails === 'hangs') return new Promise<boolean>(() => undefined);
      world.sent.push(mail);
      return true;
    },
    sendTimeoutMs: o.sendTimeoutMs,
    locale: DEFAULT_LOCALE,
    log: (message, detail) => world.logs.push(detail ? `${message} ${detail}` : message),
  };

  return { world, deps };
}

/** The answer of `fn_process_singer_invite` for a new invitation. */
export const RESERVED = {
  outcome: 'reserved',
  invitation_id: 'invite-0000-0000-0000-000000000001',
  email: 'singer@example.org',
  owner_name: 'Bart',
  song_title: 'Wachuma Song',
};
