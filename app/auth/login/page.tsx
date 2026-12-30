import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { BackButton } from '@/components/common/BackButton';
import { LoginForm } from '@/components/login-form';
import { LOGIN_MODE_COOKIE, resolveLoginMode } from '@/lib/auth/loginMode';
import { safeNextPath } from '@/lib/auth/safeNext';
import { continueHref } from '@/lib/auth/registration';
import { authBackHref } from '@/lib/auth/authBack';
import { AuthPage } from '@/components/auth/AuthShell';

export default async function Login(props: { searchParams: Promise<{ next?: string }> }) {
    const searchParams = await props.searchParams;
    const next = safeNextPath(searchParams.next);
    const supabase = await createClient();
    const [{ data: { user } }, cookieStore] = await Promise.all([
        supabase.auth.getUser(),
        cookies(),
    ]);
    // #845: also the sign-in button after a link was opened twice must not skip the name step.
    if (user) redirect(continueHref(next));

    const initialMode = resolveLoginMode(cookieStore.get(LOGIN_MODE_COOKIE)?.value);

    return (
        <AuthPage back={<BackButton href={authBackHref(searchParams.next)} testId="auth-back" />}>
            <LoginForm initialMode={initialMode} />
        </AuthPage>
    );
}
