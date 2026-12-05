import { notFound } from 'next/navigation';
import { checkAdminAccess, getAdminUserAuditLog, getAdminUserDetails } from '@/lib/admin/serverQueries';
import AdminUserDetailView from '@/components/admin/AdminUserDetailView';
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

  return <AdminUserDetailView user={userDetails} viewerId={viewer.id} auditLog={auditLog ?? []} />;
}
