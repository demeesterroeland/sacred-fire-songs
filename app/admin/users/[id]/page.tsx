import { notFound } from 'next/navigation';
import { checkAdminAccess, getAdminUserAuditLog, getAdminUserDetails } from '@/lib/admin/serverQueries';
import AdminUserDetailView from '@/components/admin/AdminUserDetailView';
import { createAdminClient } from '@/lib/supabase/admin';
import { fetchInvitationPanelState } from '@/lib/admin/resendInvitation';
import { accountDeletionEnabled } from '@/lib/admin/scheduler';
import { isUuid } from '@/lib/validation/uuid';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdminUserDetailPage({ params }: Props) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [userDetails, auditLog, { user: viewer }] = await Promise.all([
    getAdminUserDetails(id),
    getAdminUserAuditLog(id),
    checkAdminAccess(),
  ]);

  if (!userDetails || !viewer) {
    notFound();
  }

  // Story 3.6.9 (#714): whether the invitation can be resent comes from the auth user, not from the profile alone.
  const invitation = await fetchInvitationPanelState(createAdminClient(), userDetails.id, userDetails);

  return (
    <AdminUserDetailView
      user={userDetails}
      viewerId={viewer.id}
      auditLog={auditLog ?? []}
      invitation={invitation}
      deletionEnabled={accountDeletionEnabled()}
    />
  );
}
