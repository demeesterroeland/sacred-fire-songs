'use client';

import { createClient } from '@/lib/supabase/client';
import { useSearchParams } from 'next/navigation';
import { useState, Suspense } from 'react';
import { Lock, ShieldCheck, ArrowRight } from "lucide-react";
import { AppLink as Link } from '@/components/ui/app-link';

import { PasswordInput } from '@/components/ui/password-input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { AuthCard, AuthHeader, AuthNotice, AuthPage, authFooterClass, authIconClass, authInputClass, authLabelClass, authLinkClass } from '@/components/auth/AuthShell';

import { useLocale } from '@/context/LocaleContext';
import { authNoticeKey, PASSWORD_CHANGE_REQUIRED_NOTICE } from '@/lib/auth/notice';
import { errorMessage } from '@/lib/errors/errorCode';
import { safeNextPath } from '@/lib/auth/safeNext';
import { hardNavigate } from '@/lib/auth/hardNavigate';
import { CHANGE_PASSWORD_ENDPOINT, FORCED_PASSWORD_PATH } from '@/lib/auth/forcedPasswordChange';
import type { ChangePasswordError } from '@/lib/auth/changePassword';
import type { TranslationKey } from '@/messages/en';

/** Sentence for what the endpoint answered; unknown answers give the default text. */
const ERROR_KEYS: Readonly<Record<ChangePasswordError, TranslationKey>> = {
    samePassword: 'errors.auth.samePassword',
    tooLong: 'auth.updatePassword.tooLong',
    weakPassword: 'errors.auth.weakPassword',
    rateLimited: 'errors.auth.rateLimited',
    accountSuspended: 'errors.auth.accountSuspended',
    unavailable: 'common.errorOccurred',
    notConfigured: 'auth.updatePassword.notConfigured',
    unauthenticated: 'errors.notSignedIn',
    invalid: 'common.errorOccurred',
    failed: 'common.errorOccurred',
};

/** Story 3.6.10 (#719): choose a new password. Shared by the forced change after a one-time password and the reset by e-mail. */
function UpdatePasswordContent() {
    const { t } = useLocale();
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const searchParams = useSearchParams();
    const message = searchParams.get('message');
    const messageKey = authNoticeKey(message);
    const forced = message === PASSWORD_CHANGE_REQUIRED_NOTICE;
    // Back to the page the person wanted. Never the password page itself, never an off-site address.
    const next = safeNextPath(searchParams.get('next'));
    const target = next === FORCED_PASSWORD_PATH || next.startsWith(`${FORCED_PASSWORD_PATH}?`) || next.startsWith(`${FORCED_PASSWORD_PATH}/`) ? '/' : next;

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setError(t('settings.security.mismatch'));
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            // The server changes the password (and, after a one-time password, clears the flag in the same step).
            const response = await fetch(CHANGE_PASSWORD_ENDPOINT, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ password }),
            });
            const result: { ok?: boolean; error?: string; signedIn?: boolean } | null = await response.json().catch(() => null);
            if (!response.ok || !result?.ok) {
                const key = result?.error && Object.hasOwn(ERROR_KEYS, result.error) ? ERROR_KEYS[result.error as ChangePasswordError] : 'common.errorOccurred';
                setError(t(key));
                return;
            }

            // Notify other components like Sidebar to refresh auth state
            window.dispatchEvent(new Event("auth-role-change"));

            // `signedIn: false`: the password is set, but the server could not start a new session; sign in with it.
            // Full page load, not `router.push`: the client router may hold a cached redirect back to this page.
            hardNavigate(result.signedIn === false ? `/auth/login?next=${encodeURIComponent(target)}` : target);
        } catch (error: unknown) {
            setError(errorMessage(error, t, 'common.errorOccurred'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleSignOut = async () => {
        await createClient().auth.signOut();
        window.dispatchEvent(new Event("auth-role-change"));
        hardNavigate('/auth/login');
    };

    return (
        <AuthPage>
            <AuthCard>
                <AuthHeader
                    icon={<ShieldCheck />}
                    title={t('auth.updatePassword.chooseTitle')}
                    description={t('auth.updatePassword.pageDescription')}
                />

                {messageKey && (
                    <div className="mb-6">
                        <AuthNotice tone={forced ? 'info' : 'error'}>{t(messageKey)}</AuthNotice>
                    </div>
                )}

                <form className="space-y-4 md:space-y-6" onSubmit={handleUpdatePassword}>
                    <div className="space-y-2">
                        <Label htmlFor="password" className={authLabelClass}>{t('field.newPassword')}</Label>
                        <div className="group relative">
                            <div className={authIconClass}>
                                <Lock className="size-5" />
                            </div>
                            <PasswordInput
                                id="password"
                                placeholder="••••••••"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={authInputClass}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="confirmPassword" className={authLabelClass}>{t('field.confirmPasswordShort')}</Label>
                        <div className="group relative">
                            <div className={authIconClass}>
                                <ShieldCheck className="size-5" />
                            </div>
                            <PasswordInput
                                id="confirmPassword"
                                placeholder="••••••••"
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className={authInputClass}
                            />
                        </div>
                    </div>

                    {error && <AuthNotice tone="error">{error}</AuthNotice>}

                    <Button type="submit" disabled={isLoading} className="w-full">
                        {isLoading ? t('settings.security.updating') : t('settings.security.updatePassword')}
                        <ArrowRight />
                    </Button>
                </form>

                <div className={authFooterClass}>
                    {forced ? (
                        // The sign-in page would send a signed-in person straight back here: offer sign-out instead.
                        <button type="button" onClick={handleSignOut} className={authLinkClass}>
                            {t('userMenu.signOut')}
                        </button>
                    ) : (
                        <p>
                            {t('auth.updatePassword.backTo')}
                            <Link href="/auth/login" className={`${authLinkClass} ml-1`}>
                                {t('auth.signInLink')}
                            </Link>
                        </p>
                    )}
                </div>
            </AuthCard>
        </AuthPage>
    );
}

function LoadingFallback() {
    const { t } = useLocale();
    return <div>{t('common.loading')}</div>;
}

export default function UpdatePassword() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <UpdatePasswordContent />
        </Suspense>
    );
}
