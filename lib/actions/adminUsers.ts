'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { checkAdminAccess } from '@/lib/admin/serverQueries';
import { resolveSiteOrigin } from '@/lib/admin/siteOrigin';
import { inviteOrCreateUser, type InviteMode, type InviteResult } from '@/lib/admin/inviteUser';
import { regenerateUserOtp as regenerateUserOtpCore } from '@/lib/admin/regenerateOtp';
import { isUuid } from '@/lib/validation/uuid';
import { resendInvitation as resendInvitationCore } from '@/lib/admin/resendInvitation';
import type { RegenerateOtpResult, ResendInvitationResult } from '@/lib/admin/inviteTypes';

/**
 * Admin server actions for onboarding users (Story 3.6.2, #275). Both re-check the admin role on
 * the server (`checkAdminAccess`) and use the server-only secret-key client; see `lib/admin/inviteUser.ts`.
 */

/** Resolved lazily, i.e. after the admin check; production needs `SITE_URL` (see `lib/admin/siteOrigin.ts`). */
async function redirectTo(): Promise<string | null> {
  const origin = resolveSiteOrigin({ siteUrl: process.env.SITE_URL, nodeEnv: process.env.NODE_ENV, headers: await headers() });
  return origin ? `${origin}/auth/finish-registration` : null;
}

async function run(mode: InviteMode, input: { email?: unknown; role?: unknown }): Promise<InviteResult> {
  const result = await inviteOrCreateUser({ access: checkAdminAccess, admin: createAdminClient(), redirectTo }, mode, input);
  if (result.ok) revalidatePath('/admin/users');
  return result;
}

/** Sends an invitation e-mail (template `docs/design/emails/invite.html`) and gives the account its role. */
export async function inviteUser(input: { email?: unknown; role?: unknown }): Promise<InviteResult> {
  return run('invite', input);
}

/** Creates a confirmed account with a one-time password, returned once to the admin. */
export async function createUser(input: { email?: unknown; role?: unknown }): Promise<InviteResult> {
  return run('create', input);
}

/** Regenerates a one-time password for an existing active user, returned once to the admin (Story 3.6.11, #766). */
export async function regenerateUserOtp(targetUserId: unknown): Promise<RegenerateOtpResult> {
  const result = await regenerateUserOtpCore({ access: checkAdminAccess, admin: createAdminClient() }, targetUserId);
  if (result.ok) {
    revalidatePath('/admin/users');
    revalidatePath(`/admin/users/${result.userId}`);
  }
  return result;
}

/** Sends a new invitation e-mail to an account that has not accepted yet (Story 3.6.9, #714). */
export async function resendInvitation(targetUserId: unknown): Promise<ResendInvitationResult> {
  const result = await resendInvitationCore({ access: checkAdminAccess, admin: createAdminClient(), redirectTo }, targetUserId);
  // A refusal because the account is no longer pending means the page was stale: refresh it too.
  if (result.ok || result.error === 'notInvited') {
    revalidatePath('/admin/users');
    if (typeof targetUserId === 'string' && isUuid(targetUserId)) revalidatePath(`/admin/users/${targetUserId}`);
  }
  return result;
}
