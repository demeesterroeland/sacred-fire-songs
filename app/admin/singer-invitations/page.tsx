import { checkAdminAccess } from '@/lib/admin/serverQueries';
import { fetchSingerInvitations, parseInvitationFilter, parsePage } from '@/lib/admin/singerInvitations';
import { createClient } from '@/lib/supabase/server';
import SingerInvitationsList from '@/components/admin/SingerInvitationsList';

export const dynamic = 'force-dynamic';

/** Story 3.6.13 (#887): the singers without an account that members invited, and what came of it. */
export default async function AdminSingerInvitationsPage({
  searchParams,
}: {
  searchParams: Promise<{ result?: string | string[]; page?: string | string[] }>;
}) {
  // The layout shows the "no access" notice; this page then has nothing to ask the database.
  if (!(await checkAdminAccess()).authorized) return null;

  const params = await searchParams;
  const filter = parseInvitationFilter(params.result);
  const page = parsePage(params.page);
  const result = await fetchSingerInvitations(await createClient(), filter, page);
  // The key drops addresses that were shown when the admin moves to another filter or page.
  return <SingerInvitationsList key={`${filter}-${page}`} result={result} filter={filter} page={page} />;
}
