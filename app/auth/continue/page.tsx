import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { signInDestination } from '@/lib/auth/registration';

/**
 * #845: every sign-in passes here on its way to `next`, so a member without a name is asked for it once.
 * It renders nothing. The proxy runs first: a suspended account is signed out and a forced password change
 * is done before this page is reached (it then returns here).
 */
export default async function ContinueAfterSignIn(props: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await props.searchParams;
  redirect(await signInDestination(await createClient(), next));
}
