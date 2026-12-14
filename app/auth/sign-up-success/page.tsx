'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppLink as Link } from '@/components/ui/app-link';
import { Mail, Loader2 } from 'lucide-react';
import { useLocale } from '@/context/LocaleContext';
import { safeEmailParam } from '@/lib/auth/notice';
import { cn } from '@/lib/utils';
import { AuthCard, AuthHeader, authFooterClass } from '@/components/auth/AuthShell';

function SignUpSuccessContent() {
    const { t } = useLocale();
    const searchParams = useSearchParams();
    const email = safeEmailParam(searchParams.get('email'));
    const next = searchParams.get('next');

    return (
        <div className="flex-1 flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
            <AuthCard className="flex flex-col items-center">
                <AuthHeader
                    icon={<Mail />}
                    title={t('auth.signUpSuccess.title')}
                    description={t('auth.signUpSuccess.description')}
                />
                {email && (
                    <p className="mb-6 max-w-full truncate text-meta font-semibold text-fg">{email}</p>
                )}

                <div className={cn(authFooterClass, 'w-full')}>
                    <Link
                        href={`/auth/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}
                        className="text-fg-muted underline underline-offset-4 hover:text-fg"
                    >
                        {t('auth.signUpSuccess.returnToLogin')}
                    </Link>
                </div>
            </AuthCard>
        </div>
    );
}

export default function SignupSuccess() {
    return (
        <Suspense fallback={<div className="flex-1 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-fg-muted" /></div>}>
            <SignUpSuccessContent />
        </Suspense>
    );
}
