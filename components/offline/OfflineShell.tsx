'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { AppLink as Link } from '@/components/ui/app-link';
import { OfflineMessage } from '@/components/offline/OfflineMessage';
import { OfflineView } from '@/components/offline/OfflineViews';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/context/LocaleContext';
import { useShellLibrary } from '@/context/ShellLibraryContext';
import { resolveShellView } from '@/lib/offline/shellView';

/** The address of a plain click on a link of this app; null for everything the browser must handle itself. */
function ownLinkOf(event: MouseEvent): string | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  if (!link?.href || link.hasAttribute('download') || (link.target && link.target !== '_self')) return null;
  return new URL(link.href).origin === window.location.origin ? link.href : null;
}

/**
 * The page the service worker (public/sw.js) shows at any address when the server gives none (Story 4.3.5, #361).
 *
 * Its HTML is the same for every visitor and address; everything here comes from the address bar and from the library
 * on this device, which `OfflineLibraryProvider` in the root layout opens.
 */
export function OfflineShell({
  reload = () => window.location.reload(),
  open = (url: string) => window.location.assign(url),
}: {
  reload?: () => void;
  open?: (url: string) => void;
}) {
  const { t } = useLocale();
  const pathname = usePathname();
  const shell = useShellLibrary();
  const stored = shell !== null;
  const router = shell?.router;

  // Nothing to read here: leave as soon as there is a connection, like public/offline.html.
  useEffect(() => {
    if (stored) return;
    window.addEventListener('online', reload);
    return () => window.removeEventListener('online', reload);
  }, [stored, reload]);

  // The router would ask the server for the next page first. Without a connection only the address has to change; with
  // one, a normal page load gives the server a new chance.
  useEffect(() => {
    if (!router) return;
    const onClick = (event: MouseEvent) => {
      const url = ownLinkOf(event);
      if (!url) return;
      event.preventDefault();
      if (navigator.onLine) open(url);
      else router.push(url);
    };
    window.addEventListener('click', onClick, { capture: true });
    return () => window.removeEventListener('click', onClick, { capture: true });
  }, [router, open]);

  if (!stored) {
    const texts = navigator.onLine ? 'unavailable' : 'offline';
    return (
      <OfflineMessage title={t(`${texts}.title`)} description={t(`${texts}.description`)}>
        <Button size="lg" onClick={reload}>
          {t('offline.retry')}
        </Button>
      </OfflineMessage>
    );
  }

  const view = resolveShellView(pathname);
  if (view.view === 'none') {
    return (
      <OfflineMessage title={t('offlineShell.onlineOnly.title')} description={t('offlineShell.onlineOnly.description')}>
        <Button asChild size="lg">
          <Link href="/songs">{t('offlineShell.onlineOnly.songs')}</Link>
        </Button>
      </OfflineMessage>
    );
  }

  return (
    <div data-testid="offline-view" data-view={view.view}>
      <OfflineView {...view} />
    </div>
  );
}
