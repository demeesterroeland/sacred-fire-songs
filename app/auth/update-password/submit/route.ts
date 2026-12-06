import { NextResponse, type NextRequest } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { changePassword, type ChangePasswordError, type ChangePasswordResult, type PasswordProbe } from '@/lib/auth/changePassword';

/**
 * The person chooses a new password (Story 3.6.10, #719): the only way to clear `must_change_password`.
 * See `lib/auth/changePassword.ts` for the rules. JSON only: a cross-site HTML form cannot send that
 * content type without a CORS preflight, and the session cookie is not sent cross-site anyway.
 */
const STATUS: Record<ChangePasswordError | 'badRequest' | 'unsupported', number> = {
  unauthenticated: 401,
  invalid: 400,
  badRequest: 400,
  unsupported: 415,
  tooLong: 422,
  samePassword: 422,
  weakPassword: 422,
  rateLimited: 429,
  accountSuspended: 403,
  unavailable: 503,
  notConfigured: 503,
  failed: 500,
};

const NO_STORE = { 'cache-control': 'no-store' };

const reply = (result: ChangePasswordResult | { ok: false; error: 'badRequest' | 'unsupported' }) =>
  NextResponse.json(result, { status: result.ok ? 200 : STATUS[result.error], headers: NO_STORE });

/**
 * Does `email` + `password` sign in, i.e. is it the person's current password? The probe session is ended again.
 * Only a refused sign-in (`invalid_credentials`) means "a different password".
 */
async function passwordMatchesCurrent(email: string, password: string): Promise<PasswordProbe> {
  const isDev = process.env.NODE_ENV === 'development';
  const probe = createSupabaseClient(
    (isDev ? process.env.NEXT_PUBLIC_SUPABASE_URL_DEV : process.env.NEXT_PUBLIC_SUPABASE_URL)!,
    (isDev ? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY_DEV : process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)!,
    { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
  );
  const { data, error } = await probe.auth.signInWithPassword({ email, password });
  if (error) return error.code === 'invalid_credentials' ? { kind: 'different' } : { kind: 'error', code: error.code };
  if (!data?.session) return { kind: 'error' };
  await probe.auth.signOut({ scope: 'local' });
  return { kind: 'same' };
}

export async function POST(request: NextRequest) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return reply({ ok: false, error: 'unsupported' });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return reply({ ok: false, error: 'badRequest' });
  }
  const password = body && typeof body === 'object' ? (body as { password?: unknown }).password : undefined;

  const supabase = await createClient();
  const result = await changePassword(
    {
      getUser: async () => (await supabase.auth.getUser()).data.user,
      userAuth: supabase.auth,
      admin: createAdminClient(),
      passwordMatchesCurrent,
    },
    password,
  );
  return reply(result);
}
