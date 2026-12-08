'use server';

import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { DEFAULT_LOCALE } from '@/lib/i18n';
import { getSmtpConfig } from '@/lib/notifications/email';
import { sendMail } from '@/lib/notifications/mailer';
import { resolveSiteOrigin } from '@/lib/admin/siteOrigin';
import { saveSingerAttribution, type SingerAttributionDeps } from '@/lib/singers/singerInvite';

/**
 * The server action behind the attribution dialog (Story 3.6.7, #674): saves who sang a take and, for an
 * unregistered singer with an e-mail address, invites them. It replaces the browser-side update, because
 * the invitation needs the secret-key client and must be decided on the server. The rules live in
 * `lib/singers/singerInvite.ts`; this file only builds the services (session, secret-key client, mailer).
 *
 * What the browser gets back is `{ success }` or a short error, plus `inviteNotSent` when the owner must be
 * warned that no invitation went out (#880). It never says why: a daily limit, an address that was invited
 * before and a failed send look the same, and so do a mailed stranger and a linked member.
 * `singerCannotListen` is the exception: it follows from the owner's own choice, not from the address (#892).
 */

const asId = (v: unknown): string | null => (typeof v === 'string' && v.length > 0 && v.length <= 64 ? v : null);
const asText = (v: unknown): string | null => (typeof v === 'string' ? v : null);

export async function updateSingerAttribution(
  recordingId: string,
  attribution: {
    /** The singer profile the dialog loaded; the save is refused when the take has another one by now. */
    expectedSingerProfileId?: string | null;
    singerProfileId?: string | null;
    singerName?: string | null;
    /** Leave out (undefined) to keep the stored address. */
    singerEmail?: string | null;
    /** The owner lets the singer hear the take. Leave out (undefined) to keep the stored choice. */
    singerCanListen?: boolean;
  },
): Promise<{ success: boolean; error?: string; inviteNotSent?: true; singerCannotListen?: true }> {
  const id = asId(recordingId);
  if (!id) return { success: false, error: 'Take not found.' };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const a = attribution ?? {};
  const deps: SingerAttributionDeps = {
    user: user ? { id: user.id } : null,
    isSuspended: async () => {
      const { data } = await supabase.rpc('fn_is_suspended');
      return data === true;
    },
    updateTake: async ({ recordingId: rid, userId, expectedProfileId, patch }) => {
      let query = supabase.from('user_recordings').update(patch).eq('id', rid).eq('user_id', userId);
      query = expectedProfileId === null ? query.is('singer_profile_id', null) : query.eq('singer_profile_id', expectedProfileId);
      const { data, error } = await query.select('id');
      return { updated: data?.length ?? 0, error: !!error };
    },
    endShare: async (rid, profileId) => {
      const { error } = await supabase.from('recording_shares').delete().eq('recording_id', rid).eq('shared_with_user_id', profileId);
      return !error;
    },
    takeExists: async (rid, userId) => {
      const { data } = await supabase.from('user_recordings').select('id').eq('id', rid).eq('user_id', userId).maybeSingle();
      return !!data;
    },
    admin: createAdminClient(),
    smtpConfigured: getSmtpConfig() !== null,
    separateAliases: process.env.INVITE_PLUS_ALIASES_SEPARATELY === 'true',
    signUpLink: async () => {
      // The link ends up in an e-mail to a stranger: production needs SITE_URL, never the request's Host.
      const origin = resolveSiteOrigin({ siteUrl: process.env.SITE_URL, nodeEnv: process.env.NODE_ENV, headers: await headers() });
      return origin ? `${origin}/auth/sign-up` : null;
    },
    sendMail,
    // Profiles do not store a language yet, so e-mails go out in the default locale (like the share e-mail).
    locale: DEFAULT_LOCALE,
  };

  const result = await saveSingerAttribution(deps, {
    recordingId: id,
    expectedSingerProfileId: asId(a.expectedSingerProfileId),
    singerProfileId: asId(a.singerProfileId),
    singerName: asText(a.singerName),
    singerEmail: a.singerEmail === undefined ? undefined : asText(a.singerEmail),
    singerCanListen: typeof a.singerCanListen === 'boolean' ? a.singerCanListen : undefined,
  });
  if (!result.success) return { success: false, error: result.error };
  if (!result.inviteNotSent) return { success: true };
  return { success: true, inviteNotSent: true, ...(result.invite === 'private' ? { singerCannotListen: true as const } : {}) };
}
