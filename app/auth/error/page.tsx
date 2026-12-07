'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { useLocale } from '@/context/LocaleContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { errorKeyForRedirect, SIGNUP_FLOW } from '@/lib/auth/notice';
import { afterRegistrationPath } from '@/lib/auth/registration';

function ErrorContent() {
    const { t } = useLocale();
    const searchParams = useSearchParams();
    // A code from the redirect, never text: unknown values give the default sentence. `flow=invite` words an
    // expired invitation link ("ask an administrator"); every other value is ignored.
    const textKey = errorKeyForRedirect(searchParams.get('reason'), searchParams.get('flow'));
    const text = t(textKey);
    // #715: a sign-up link that could not sign this browser in is not a failure of the account: offer sign-in,
    // and keep the (untrusted, so validated again) page to return to.
    const signUp = searchParams.get('flow') === SIGNUP_FLOW;
    const next = signUp ? afterRegistrationPath(searchParams.get('next')) : '/';
    const loginHref = next === '/' ? '/auth/login' : `/auth/login?next=${encodeURIComponent(next)}`;
    // A rate limit or a suspended account keeps its own sentence, so also the neutral title and button.
    const offerSignIn = signUp && (textKey === 'auth.error.signUpLinkUsed' || textKey === 'auth.error.signUpMayBeConfirmed');

    return (
        <div className="flex-1 flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
            <div className="w-full max-w-md bg-surface border border-line rounded-panel p-8 flex flex-col items-center">
                <div className={cn('size-16 border-2 rounded-pill flex items-center justify-center mb-6', offerSignIn ? 'border-line-strong text-fg-muted' : 'border-danger text-danger')}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                </div>
                <h1 className="text-title font-bold text-fg mb-4">{t(offerSignIn ? 'auth.error.signUpTitle' : 'auth.error.title')}</h1>
                <p className="text-fg-muted mb-8 whitespace-pre-wrap">
                    {text}
                </p>
                <Button asChild variant={offerSignIn ? 'primary' : 'outline'} size="lg">
                    <Link href={loginHref}>{t(offerSignIn ? 'auth.signInLink' : 'auth.error.backToLogin')}</Link>
                </Button>
            </div>
        </div>
    );
}

export default function Error() {
    const { t } = useLocale();
    return (
        <Suspense fallback={<div>{t('common.loading')}</div>}>
            <ErrorContent />
        </Suspense>
    );
}
