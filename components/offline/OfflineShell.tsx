'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { WifiOff } from 'lucide-react';
import { AppLink as Link } from '@/components/ui/app-link';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/context/LocaleContext';
import type { TranslationKey } from '@/lib/i18n';
import { openStoredLibrary } from '@/lib/offline/libraryStore';
import { resolveShellView, type ShellView } from '@/lib/offline/shellView';

/** Headings until the real views are built (Story 4.3.6, #362). */
const HEADINGS: Record<Exclude<ShellView['view'], 'none'>, TranslationKey> = {
  home: 'nav.home',
  songs: 'nav.songs',
  song: 'nav.songs',
  playlists: 'nav.playlists',
  playlist: 'nav.playlists',
};

function Message({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full min-h-[60vh] flex-1 flex-col items-center justify-center bg-bg p-8 text-center">
      <WifiOff aria-hidden="true" className="mb-6 size-16 text-fg-subtle" />
      <h1 className="mb-3 text-title font-semibold text-fg">{title}</h1>
      <p className="mb-8 max-w-xs text-body text-fg-muted">{description}</p>
      {children}
    </div>
  );
}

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
 * on this device.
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
  const [stored, setStored] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    openStoredLibrary()
      .then((library) => {
        library?.close();
        return library !== null;
      })
      .catch(() => false)
      .then((found) => {
        if (!cancelled) setStored(found);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Nothing to read here: leave as soon as there is a connection, like public/offline.html.
  useEffect(() => {
    if (stored !== false) return;
    window.addEventListener('online', reload);
    return () => window.removeEventListener('online', reload);
  }, [stored, reload]);

  // The router would ask the server for the next page first. Without a connection only the address has to change; with
  // one, a normal page load gives the server a new chance.
  useEffect(() => {
    if (!stored) return;
    const onClick = (event: MouseEvent) => {
      const url = ownLinkOf(event);
      if (!url) return;
      event.preventDefault();
      if (navigator.onLine) open(url);
      else window.history.pushState(null, '', url);
    };
    window.addEventListener('click', onClick, { capture: true });
    return () => window.removeEventListener('click', onClick, { capture: true });
  }, [stored, open]);

  if (stored === null) return null;

  if (!stored) {
    const texts = navigator.onLine ? 'unavailable' : 'offline';
    return (
      <Message title={t(`${texts}.title`)} description={t(`${texts}.description`)}>
        <Button size="lg" onClick={reload}>
          {t('offline.retry')}
        </Button>
      </Message>
    );
  }

  const { view } = resolveShellView(pathname);
  if (view === 'none') {
    return (
      <Message title={t('offlineShell.onlineOnly.title')} description={t('offlineShell.onlineOnly.description')}>
        <Button asChild size="lg">
          <Link href="/songs">{t('offlineShell.onlineOnly.songs')}</Link>
        </Button>
      </Message>
    );
  }

  return (
    <div data-testid="offline-view" data-view={view} className="p-4">
      <h1 className="text-title font-semibold text-fg">{t(HEADINGS[view])}</h1>
    </div>
  );
}
