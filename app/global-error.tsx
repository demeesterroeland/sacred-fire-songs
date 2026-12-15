'use client';

import './globals.css';
import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ACTIVE_STYLE } from '@/lib/design/tokens';
import { LOCALE_COOKIE, LOCALE_STORAGE_KEY, readCookie, resolveLocale, tWithLocale, type Locale } from '@/lib/i18n';

/** The visitor's language without the app's providers: stored choice, cookie, browser. */
function visitorLocale(): Locale {
  if (typeof window === 'undefined') return resolveLocale({});
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    // storage blocked
  }
  return resolveLocale({ stored, cookie: readCookie(document.cookie, LOCALE_COOKIE), browserLanguages: navigator.languages });
}

/** Dark is the default, as in the root layout's theme script. */
function prefersDark(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const theme = JSON.parse(localStorage.getItem('sacred-fire-songs-preferences') || '{}').theme || 'dark';
    return theme === 'system' ? window.matchMedia('(prefers-color-scheme: dark)').matches : theme === 'dark';
  } catch {
    return true;
  }
}

/**
 * #950: the root layout itself failed, so this replaces the whole document, without the app's providers.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  const locale = visitorLocale();
  return (
    <html lang={locale} data-style={ACTIVE_STYLE} className={prefersDark() ? 'dark' : undefined} suppressHydrationWarning>
      <body className="antialiased font-sans">
        <main className="flex min-h-screen flex-col items-center justify-center bg-bg p-8 text-center text-fg">
          <TriangleAlert aria-hidden="true" className="mb-6 size-16 text-fg-subtle" />
          <h1 className="mb-3 text-title font-semibold">{tWithLocale(locale, 'feedback.error.title')}</h1>
          <p className="mb-8 max-w-xs text-body text-fg-muted">{tWithLocale(locale, 'feedback.error.description')}</p>
          <Button type="button" size="lg" onClick={() => retry()}>
            {tWithLocale(locale, 'feedback.error.retry')}
          </Button>
        </main>
      </body>
    </html>
  );
}
