'use client';

import { TriangleAlert } from 'lucide-react';
import { AppLink } from '@/components/ui/app-link';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/context/LocaleContext';

/**
 * #950: the page failed while rendering. Says so and offers to try again, instead of a blank screen.
 * `retry` fetches and renders the page once more. The error itself is never shown.
 */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const { t } = useLocale();
  return (
    <div className="flex h-full min-h-[60vh] flex-1 flex-col items-center justify-center bg-bg p-8 text-center">
      <TriangleAlert aria-hidden="true" className="mb-6 size-16 text-fg-subtle" />
      <h1 className="mb-3 text-title font-semibold text-fg">{t('feedback.error.title')}</h1>
      <p className="mb-8 max-w-xs text-body text-fg-muted">{t('feedback.error.description')}</p>
      <div className="flex flex-col items-center gap-4">
        <Button type="button" size="lg" onClick={() => retry()}>
          {t('feedback.error.retry')}
        </Button>
        <AppLink href="/" className="inline-flex min-h-tap items-center text-fg-muted underline underline-offset-4">
          {t('feedback.notFound.page.home')}
        </AppLink>
      </div>
    </div>
  );
}
