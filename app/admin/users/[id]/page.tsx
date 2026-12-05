import { notFound } from 'next/navigation';
import { checkAdminAccess, getAdminUserDetails } from '@/lib/admin/serverQueries';
import AdminUserDetailView from '@/components/admin/AdminUserDetailView';
import { isUuid } from '@/lib/validation/uuid';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdminUserDetailPage({ params }: Props) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [userDetails, access] = await Promise.all([getAdminUserDetails(id), checkAdminAccess()]);

  if (!userDetails) {
    notFound();
  }

  return <AdminUserDetailView user={userDetails} viewerId={access.user?.id ?? null} />;
}
