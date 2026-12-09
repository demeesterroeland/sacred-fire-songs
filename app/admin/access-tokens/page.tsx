import { notFound } from 'next/navigation';
import { checkAdminAccess } from '@/lib/admin/serverQueries';
import { fetchAdminAccessTokens, fetchMcpSwitch } from '@/lib/admin/accessTokens';
import { parsePage } from '@/lib/admin/singerInvitations';
import { effectiveFeatures } from '@/lib/mcp/enabled';
import { createClient } from '@/lib/supabase/server';
import AdminAccessTokens from '@/components/admin/AdminAccessTokens';

export const dynamic = 'force-dynamic';

/** Story 8.1.9 (#915): every member's access tokens and the global MCP switch. */
export default async function AdminAccessTokensPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  // Like the settings tab, there is nothing to show on an install without MCP.
  if (!effectiveFeatures().mcp) notFound();
  // The layout shows the "no access" notice; this page then has nothing to ask the database.
  if (!(await checkAdminAccess()).authorized) return null;

  const page = parsePage((await searchParams).page);
  const supabase = await createClient();
  const [result, switchedOn] = await Promise.all([fetchAdminAccessTokens(supabase, page), fetchMcpSwitch(supabase)]);
  return <AdminAccessTokens result={result} switchedOn={switchedOn} page={page} />;
}
