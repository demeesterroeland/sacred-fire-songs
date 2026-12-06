'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { hasAuthCookie } from '@/lib/auth/suspendedAccount';
import { clearPdfCache } from '@/lib/export/pdfCache';
import { clearSongDraft } from '@/lib/songs/songDraft';
import { createClient } from '@/lib/supabase/client';

/**
 * Signs this device out when the server cleared the session behind the client's back (#785), e.g.
 * the proxy for a suspended account. A soft navigation never re-renders the root layout, so the
 * header cannot learn this from a server prop: it looks at the auth cookie instead (no network call),
 * on each pathname change and when the window gets focus or becomes visible again.
 */
export function useServerSessionGuard(userId: string | undefined) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userId) return;
    const check = () => {
      if (document.visibilityState === 'hidden' || hasAuthCookie(document.cookie)) return;
      queryClient.clear();
      clearSongDraft();
      void clearPdfCache();
      // `local` emits SIGNED_OUT to every useAuth caller, also when the cookie is already gone.
      void createClient().auth.signOut({ scope: 'local' }).catch(() => {});
      router.refresh();
    };
    check();
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [pathname, userId, queryClient, router]);
}
