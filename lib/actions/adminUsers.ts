'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { checkAdminAccess } from '@/lib/admin/serverQueries';
import { inviteOrCreateUser, type InviteMode, type InviteResult } from '@/lib/admin/inviteUser';

/**
 * Admin server actions for onboarding users (Story 3.6.2, #275). Both re-check the admin role on
 * the server (`checkAdminAccess`) and use the server-only secret-key client; see `lib/admin/inviteUser.ts`.
 */
async function siteOrigin(): Promise<string> {
  const configured = process.env.SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

async function run(mode: InviteMode, input: { email?: unknown; role?: unknown }): Promise<InviteResult> {
  const result = await inviteOrCreateUser(
    {
      access: checkAdminAccess,
      admin: createAdminClient(),
      redirectTo: `${await siteOrigin()}/auth/finish-registration`,
    },
    mode,
    input,
  );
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
