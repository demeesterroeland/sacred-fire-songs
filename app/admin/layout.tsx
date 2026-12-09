import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { RETURN_PATH_HEADER, signInHref } from '@/lib/auth/guestGate';
import { checkAdminAccess } from '@/lib/admin/serverQueries';
import { effectiveFeatures } from '@/lib/mcp/enabled';
import AdminHeader from '@/components/admin/AdminHeader';
import AccessDeniedNotice from '@/components/admin/AccessDeniedNotice';

export const dynamic = 'force-dynamic';

// Same scroll container as app/library/layout.tsx: the app shell has a fixed
// height, so each section scrolls inside its own scroll container (the library layout is a <div>).
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { authorized, user } = await checkAdminAccess();

  if (!user) {
    // #600: back to the admin page the guest opened (the proxy forwards path + query).
    redirect(signInHref((await headers()).get(RETURN_PATH_HEADER) ?? '/admin'));
  }

  return (
    <div className="flex-1 min-w-0 overflow-y-auto bg-bg p-4 md:p-8 lg:p-12">
      <div className="max-w-5xl mx-auto w-full min-w-0">
        {authorized ? (
          <>
            <AdminHeader mcpEnabled={effectiveFeatures().mcp} />
            {children}
          </>
        ) : (
          <AccessDeniedNotice />
        )}
      </div>
    </div>
  );
}
