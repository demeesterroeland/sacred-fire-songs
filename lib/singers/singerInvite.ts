import type { Locale } from '@/lib/i18n';
import { buildSingerInviteEmail } from '@/lib/notifications/singerInviteEmail';

/**
 * Saving a singer attribution and inviting the credited singer by e-mail (Story 3.6.7, #674).
 *
 * Pure of Next.js: the session, the database calls, the secret-key client and the mailer are passed in
 * (`lib/actions/singerAttribution.ts` builds them), so the rules run in unit tests. Never import this from a
 * client component: the admin client has the secret key.
 *
 * Rules:
 *  - the owner, the session and the suspension are checked here on the server; nothing the browser sends
 *    about them is trusted;
 *  - the attribution is saved first and always stays saved: a limit, a missing mail server or a failed
 *    send never undoes it. The save only happens while the take still has the singer profile the dialog
 *    loaded, so a link made in the meantime (Story 3.6.8, #675) is not undone;
 *  - the invitation step is best effort. The browser only learns whether the owner should be warned that no
 *    invitation went out (`inviteNotSent`, #880), never why: a limit, an address that was invited before, a
 *    suspended account and a failed send give the same answer, and so do a mailed stranger and a linked member.
 *    Accepted: the warning can hint that an address was invited before or belongs to a suspended account;
 *    One cause is told: the singer could not hear the recording ('private', Story 4.6.12, #892). It follows from
 *    what the owner chose, and the database gives that answer for every address;
 *  - the database function decides atomically (limits, member lookup, record); this code only sends the
 *    mail it reserved, and then records how that ended;
 *  - an e-mail address is never logged: failures are logged with a code only.
 */

export interface AdminRpc {
  rpc(fn: string, args: Record<string, unknown>): PromiseLike<{ data: unknown; error: { code?: string } | null }>;
}

export interface TakePatch {
  singer_profile_id: string | null;
  singer_name: string | null;
  /** Left out to keep the stored address. */
  singer_email?: string | null;
  /** Left out to keep the stored choice. The database shares the take with the singer, or ends that share. */
  singer_can_listen?: boolean;
}

export interface SingerAttributionDeps {
  /** The verified session of this request; null = not signed in. */
  user: { id: string } | null;
  isSuspended(): Promise<boolean>;
  /** One conditional update through the caller's own session: only while the take still has `expectedProfileId`. */
  updateTake(args: { recordingId: string; userId: string; expectedProfileId: string | null; patch: TakePatch }): Promise<{ updated: number; error: boolean }>;
  /** Ends the share of this take with this member, if there is one; false when that failed. */
  endShare(recordingId: string, profileId: string): Promise<boolean>;
  takeExists(recordingId: string, userId: string): Promise<boolean>;
  /** Client with the secret key; null when `SUPABASE_SECRET_KEY` is not set. */
  admin: AdminRpc | null;
  smtpConfigured: boolean;
  /** A test server counts user+1@x and user+2@x as different addresses for the 30-day rule (#880). */
  separateAliases?: boolean;
  /** Absolute link to the sign-up page; null when no site address is configured (production needs `SITE_URL`). */
  signUpLink(): Promise<string | null>;
  sendMail(mail: { to: { name: string; address: string }; subject: string; text: string; html: string }): Promise<boolean>;
  /** How long to wait for the mail server before the send counts as failed. */
  sendTimeoutMs?: number;
  locale: Locale;
  log?: (message: string, detail?: string) => void;
}

export interface SingerAttributionInput {
  recordingId: string;
  /** The singer profile the dialog loaded (null = none). The save is refused when the take has another one now. */
  expectedSingerProfileId: string | null;
  singerProfileId: string | null;
  singerName: string | null;
  /** Leave out (undefined) to keep the stored address. */
  singerEmail?: string | null;
  /** The owner lets the singer hear the take (Story 4.6.12, #892). Leave out to keep the stored choice. */
  singerCanListen?: boolean;
}

export type SingerAttributionResult =
  | { success: true; invite: string; inviteNotSent: boolean }
  | { success: false; error: string };

export const NAME_MAX = 200;
export const EMAIL_MAX = 254;
const DEFAULT_SEND_TIMEOUT_MS = 20_000;

/**
 * Outcomes that need no warning: the mail went out, the singer is a member (linked), or this singer was already
 * invited for this recording. Everything else, also an outcome added later, warns.
 */
const NO_WARNING = new Set(['sent', 'linked', 'unchanged']);

const defaultLog = (message: string, detail?: string) => console.error('[singerInvite]', message, detail ?? '');

function codeOf(error: unknown): string {
  const code = typeof error === 'object' && error !== null && 'code' in error ? (error as { code?: unknown }).code : undefined;
  return typeof code === 'string' || typeof code === 'number' ? String(code) : 'error';
}

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' })), ms);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

/** Codes that prove no connection was made, or that the server refused before the message was handed over. */
const NEVER_HANDED_OVER = new Set(['EAUTH', 'ETLS', 'EENVELOPE', 'EDNS', 'ENOTFOUND', 'EAI_AGAIN']);

/**
 * True only when the mail definitely did not go out: the server answered with a refusal (an SMTP reply of
 * 4xx or 5xx), or no connection was made (the connect call itself failed: refused, unreachable; or the name
 * did not resolve), or the conversation failed before the message was handed over (authentication, TLS, no
 * recipient). Anything else is unclear and leaves the record reserved. In particular nodemailer reports
 * `command: 'CONN'` also when the connection breaks AFTER the server accepted the whole message, and a
 * connect or greeting timeout cannot be told from a later one, so neither counts as "never reached".
 */
export function isDefiniteSendFailure(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const e = error as { code?: unknown; syscall?: unknown; responseCode?: unknown };
  if (typeof e.responseCode === 'number' && e.responseCode >= 400 && e.responseCode < 600) return true;
  if (e.syscall === 'connect' || e.syscall === 'getaddrinfo') return true;
  return typeof e.code === 'string' && NEVER_HANDED_OVER.has(e.code);
}

/** Records how the send ended; one retry when the answer is lost, so the record does not stay "reserved". */
async function finishOnce(admin: AdminRpc, invitationId: string, sent: boolean, log: (message: string, detail?: string) => void): Promise<void> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const finished = await admin.rpc('fn_finish_singer_invite', { p_invitation_id: invitationId, p_sent: sent });
      if (!finished.error) return;
      log('recording the invitation failed', codeOf(finished.error));
    } catch (error) {
      log('recording the invitation failed', codeOf(error));
    }
  }
}

export async function saveSingerAttribution(deps: SingerAttributionDeps, input: SingerAttributionInput): Promise<SingerAttributionResult> {
  const user = deps.user;
  if (!user) return { success: false, error: 'Not authenticated' };
  if (await deps.isSuspended()) return { success: false, error: 'This account is suspended' };

  const name = input.singerName?.trim() || null;
  const email = input.singerEmail === undefined ? undefined : input.singerEmail?.trim() || null;
  if ((name?.length ?? 0) > NAME_MAX || (email?.length ?? 0) > EMAIL_MAX) {
    return { success: false, error: 'The singer details are too long.' };
  }

  // A registered singer is named from the profile: no address is stored for them.
  const profileId = input.singerProfileId || null;
  const patch: TakePatch = {
    singer_profile_id: profileId,
    singer_name: name,
    ...(profileId ? { singer_email: null } : email === undefined ? {} : { singer_email: email }),
    ...(input.singerCanListen === undefined ? {} : { singer_can_listen: input.singerCanListen }),
  };
  const saved = await deps.updateTake({ recordingId: input.recordingId, userId: user.id, expectedProfileId: input.expectedSingerProfileId, patch });
  if (saved.error) return { success: false, error: 'The attribution could not be saved.' };
  if (saved.updated === 0) {
    return (await deps.takeExists(input.recordingId, user.id))
      ? { success: false, error: 'The singer of this take changed in the meantime.' }
      : { success: false, error: 'Take not found.' };
  }

  // The database ends the share it made itself; this also ends one the owner made by hand before.
  if (profileId && input.singerCanListen === false && !(await deps.endShare(input.recordingId, profileId))) {
    return { success: false, error: 'The attribution could not be saved.' };
  }

  if (!email || profileId) return { success: true, invite: 'none', inviteNotSent: false };
  const invite = await inviteStep(deps, user.id, input.recordingId);
  return { success: true, invite, inviteNotSent: !NO_WARNING.has(invite) };
}

async function inviteStep(deps: SingerAttributionDeps, userId: string, recordingId: string): Promise<string> {
  const log = deps.log ?? defaultLog;
  const admin = deps.admin;
  if (!admin) return 'off';
  try {
    let link: string | null = null;
    try {
      link = await deps.signUpLink();
    } catch {
      link = null;
    }
    const decided = await admin.rpc('fn_process_singer_invite', {
      p_user_id: userId,
      p_recording_id: recordingId,
      p_can_send: deps.smtpConfigured && !!link,
      ...(deps.separateAliases ? { p_separate_aliases: true } : {}),
    });
    if (decided.error) {
      log('deciding the invitation failed', codeOf(decided.error));
      return 'error';
    }
    const result = (decided.data ?? {}) as Record<string, unknown>;
    const outcome = typeof result.outcome === 'string' ? result.outcome : 'none';
    if (outcome !== 'reserved') return outcome;

    const invitationId = result.invitation_id;
    const to = result.email;
    if (typeof invitationId !== 'string' || typeof to !== 'string' || !link) return 'none';

    // What became of the send: sent, failed (the server refused the mail or was never reached) or unknown.
    // Only the first two are recorded. An unknown outcome (our own time cap, a broken connection after the
    // conversation started) leaves the record "reserved": it blocks the address for 30 days, because the
    // mail may well have gone out and one mail too few is better than a second one to a stranger.
    let sendResult: 'sent' | 'failed' | 'unknown';
    try {
      const mail = buildSingerInviteEmail(
        {
          ownerName: typeof result.owner_name === 'string' ? result.owner_name : null,
          songTitle: typeof result.song_title === 'string' ? result.song_title : null,
          signUpLink: link,
        },
        deps.locale,
      );
      const delivered = await withTimeout(deps.sendMail({ to: { name: '', address: to }, ...mail }), deps.sendTimeoutMs ?? DEFAULT_SEND_TIMEOUT_MS);
      sendResult = delivered ? 'sent' : 'failed';
    } catch (error) {
      sendResult = isDefiniteSendFailure(error) ? 'failed' : 'unknown';
      log(sendResult === 'failed' ? 'sending the invitation failed' : 'sending the invitation ended unclear', codeOf(error));
    }
    if (sendResult === 'unknown') return 'send_unclear';
    await finishOnce(admin, invitationId, sendResult === 'sent', log);
    return sendResult === 'sent' ? 'sent' : 'send_failed';
  } catch (error) {
    log('the invitation step failed', codeOf(error));
    return 'error';
  }
}
