'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { after } from 'next/server';
import { DEFAULT_LOCALE } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n/server';
import { readOperator } from '@/lib/legal/operator';
import { buildAccountDeletionEmail } from '@/lib/notifications/accountDeletionEmail';
import { sendMail } from '@/lib/notifications/mailer';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  cancelAccountDeletion,
  requestAccountDeletion,
  type CancelDeletionResult,
  type RequestDeletionResult,
} from '@/lib/admin/accountDeletion';
import { isKeepAccountToken, keepAccountLink } from '@/lib/admin/keepAccount';
import { accountDeletionEnabled } from '@/lib/admin/scheduler';
import { resolveSiteOrigin } from '@/lib/admin/siteOrigin';
import { isUuid } from '@/lib/validation/uuid';

/**
 * Story 3.6.14 (#912): ask to delete an account (your own, or any account as an admin) and undo that (admins, or the
 * person who asked for it, with the link in their e-mail). Who may do what is decided by the database functions, which
 * read the signed-in person from the session; only `keepAccountAction` has no session and checks the link instead.
 */

type Client = Awaited<ReturnType<typeof createClient>>;
type Failure = Extract<RequestDeletionResult, { ok: false }>;

async function run<T extends { ok: boolean }>(
  targetId: unknown,
  act: (supabase: Client, targetId: string, callerId: string) => Promise<T | Failure>,
): Promise<T | Failure> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, code: 'not_allowed' };
    if (typeof targetId !== 'string' || !isUuid(targetId)) return { ok: false, code: 'not_found' };

    const result = await act(supabase, targetId, user.id);
    if (result.ok) {
      revalidatePath('/admin/users');
      revalidatePath(`/admin/users/${targetId}`);
    }
    return result;
  } catch (error) {
    console.error('[accountDeletion]', error);
    return { ok: false, code: 'failed' };
  }
}

/**
 * Tells the person how to stop the deletion, after the response: the request stands whatever happens to the mail.
 * Profiles store no language, so only somebody who asks for their own account is written to in their language.
 */
async function mailThePerson(address: string, userId: string, byMember: boolean, deleteAfter: string): Promise<void> {
  const locale = byMember ? await getServerLocale() : DEFAULT_LOCALE;
  // Only somebody who asked for it themselves can undo it themselves.
  const origin = byMember
    ? resolveSiteOrigin({ siteUrl: process.env.SITE_URL, nodeEnv: process.env.NODE_ENV, headers: await headers() })
    : null;
  const keepLink = keepAccountLink(origin, userId, deleteAfter);
  const mail = buildAccountDeletionEmail({ byMember, deleteAfter, operator: readOperator(), keepLink }, locale);
  after(async () => {
    try {
      if (!(await sendMail({ to: { name: '', address }, ...mail }))) console.warn('[accountDeletion] no mail server is set; no e-mail sent');
    } catch (error) {
      // The message of a mail error can hold the address: only the code is logged.
      console.error('[accountDeletion] the e-mail failed', (error as { code?: unknown } | null)?.code ?? 'error');
    }
  });
}

export async function requestAccountDeletionAction(
  targetId: unknown,
  confirmEmail: unknown,
): Promise<RequestDeletionResult> {
  return run<RequestDeletionResult>(targetId, async (supabase, id, callerId) => {
    if (!accountDeletionEnabled()) return { ok: false, code: 'not_configured' };
    const result = await requestAccountDeletion({
      userClient: supabase,
      adminClient: createAdminClient(),
      targetId: id,
      confirmEmail,
    });
    if (!result.ok) return result;

    // The database accepted what was typed as the address of the account.
    await mailThePerson(String(confirmEmail).trim(), id, id === callerId, result.deleteAfter).catch((error) =>
      console.error('[accountDeletion] preparing the e-mail failed', error),
    );
    if (id === callerId) {
      // Clears the session cookies. The account is blocked already, so a failure changes nothing.
      await supabase.auth.signOut().catch((error) => console.error('[accountDeletion] sign-out failed', error));
    }
    return result;
  });
}

export async function cancelAccountDeletionAction(targetId: unknown): Promise<CancelDeletionResult> {
  return run<CancelDeletionResult>(targetId, (supabase, id) =>
    cancelAccountDeletion({ userClient: supabase, adminClient: createAdminClient(), targetId: id }),
  );
}

/**
 * The person keeps the account they asked to delete. They cannot sign in, so the link from the e-mail is the proof.
 * Every link that does not fit gets the same answer: it says nothing about the account.
 */
export async function keepAccountAction(account: unknown, token: unknown): Promise<CancelDeletionResult> {
  const refused = { ok: false, code: 'not_requested' } as const;
  if (typeof account !== 'string' || !isUuid(account) || typeof token !== 'string') return refused;
  try {
    const admin = createAdminClient();
    if (!admin) return { ok: false, code: 'not_configured' };
    const { data: planned, error } = await admin
      .from('account_deletions')
      .select('delete_after, by_member')
      .eq('user_id', account)
      .maybeSingle();
    if (error) {
      console.error('[accountDeletion] reading the deletion failed', error.message);
      return { ok: false, code: 'failed' };
    }
    if (!planned?.by_member || !isKeepAccountToken(token, account, planned.delete_after)) return refused;

    const result = await cancelAccountDeletion({ userClient: admin, adminClient: admin, targetId: account });
    if (result.ok) {
      revalidatePath('/admin/users');
      revalidatePath(`/admin/users/${account}`);
    }
    return result;
  } catch (error) {
    console.error('[accountDeletion]', error);
    return { ok: false, code: 'failed' };
  }
}
