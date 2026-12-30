import type { SupabaseClient } from '@supabase/supabase-js';
import { isUuid } from '@/lib/validation/uuid';

/**
 * Story 3.6.13 (#887): the singers that members invited, for admins. The client is injected (the admin's own
 * session, never the secret key): the database functions check the admin and hide most of the address, so a
 * full address only leaves the database through `revealInvitationAddress`, which records it in the history.
 */

type RpcClient = { rpc: (...args: Parameters<SupabaseClient['rpc']>) => PromiseLike<{ data: unknown; error: unknown }> };

export const SINGER_INVITATIONS_PAGE_SIZE = 50;

export const INVITATION_FILTERS = ['all', 'sent', 'failed', 'blocked'] as const;
export type InvitationFilter = (typeof INVITATION_FILTERS)[number];

/** Mirrors `singer_invitations.status`, without `linked`: that address already belonged to a member. */
export type SingerInvitationStatus = 'sent' | 'failed' | 'reserved' | 'skipped' | 'suppressed';

export interface SingerInvitation {
  id: string;
  created_at: string;
  inviter_id: string | null;
  inviter_name: string | null;
  masked_email: string;
  /** Null when the recording or the song was deleted. */
  song_title: string | null;
  status: SingerInvitationStatus;
  /** An account confirmed this address after the invitation. */
  joined: boolean;
}

export interface SingerInvitationsPage {
  rows: SingerInvitation[];
  hasNext: boolean;
}

export type RevealAddressResult = { ok: true; email: string } | { ok: false; reason: 'gone' | 'error' };

type SearchParam = string | string[] | undefined;

export function parseInvitationFilter(value: SearchParam): InvitationFilter {
  return INVITATION_FILTERS.find((filter) => filter === value) ?? 'all';
}

export function parsePage(value: SearchParam): number {
  return typeof value === 'string' && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1;
}

/** One page, newest first. Null when the list could not be read, so the page never calls that "no invitations". */
export async function fetchSingerInvitations(
  supabase: RpcClient,
  filter: InvitationFilter,
  page: number,
): Promise<SingerInvitationsPage | null> {
  const { data, error } = await supabase.rpc('admin_list_singer_invitations', {
    p_filter: filter,
    p_limit: SINGER_INVITATIONS_PAGE_SIZE + 1,
    p_offset: (page - 1) * SINGER_INVITATIONS_PAGE_SIZE,
  });
  if (error || !Array.isArray(data)) {
    console.error('[fetchSingerInvitations]', error);
    return null;
  }
  const rows = data as SingerInvitation[];
  return { rows: rows.slice(0, SINGER_INVITATIONS_PAGE_SIZE), hasNext: rows.length > SINGER_INVITATIONS_PAGE_SIZE };
}

/** The full address of one invitation. The address is never logged. */
export async function revealInvitationAddress(supabase: RpcClient, invitationId: unknown): Promise<RevealAddressResult> {
  if (typeof invitationId !== 'string' || !isUuid(invitationId)) return { ok: false, reason: 'error' };
  const { data, error } = await supabase.rpc('admin_reveal_singer_invitation', { p_invitation_id: invitationId });
  if (error) {
    console.error('[revealInvitationAddress]', error);
    return { ok: false, reason: 'error' };
  }
  return typeof data === 'string' ? { ok: true, email: data } : { ok: false, reason: 'gone' };
}
