// Story 3.6.10 (#719) — testing/bdd/features/auth/forced-password-change.feature
import { After, Before, Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { inviteOrCreateUser, type InviteDeps } from '../../../../lib/admin/inviteUser';
import { regenerateUserOtp, type RegenerateOtpDeps } from '../../../../lib/admin/regenerateOtp';
import { changePassword, type ChangePasswordDeps, type ChangePasswordResult } from '../../../../lib/auth/changePassword';
import { forcedPasswordDecision, mustChangePassword } from '../../../../lib/auth/forcedPasswordChange';

const ADMIN_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'; // the seeded admin profile

type AuthError = { code?: string; message: string } | null;
type AppMetadata = Record<string, unknown>;
interface AuthUser {
  id: string;
  email: string;
  app_metadata: AppMetadata;
}
/** The person's own client: what the route handler gets from the session cookies. */
interface UserSession {
  getUser: () => Promise<AuthUser | null>;
  userAuth: ChangePasswordDeps['userAuth'];
}
interface Server {
  admin: (InviteDeps['admin'] & RegenerateOtpDeps['admin']) | null;
  adminOrNull: (enabled: boolean) => Server['admin'];
  signIn: (email: string, password: string) => Promise<{ session: UserSession | null; error: AuthError }>;
  passwordMatchesCurrent: ChangePasswordDeps['passwordMatchesCurrent'];
  /** Stand-in for registering through the invitation link: the invited person sets a password. */
  finishInvitation: (userId: string, password: string) => Promise<void>;
  failNextPasswordSave: () => void;
  cleanup: () => Promise<void>;
}

// ---- an in-memory auth server that behaves like the real one (the @seed scenarios check these behaviours) ----

function fakeServer(): Server {
  interface Account { id: string; email: string; password: string | null; app_metadata: AppMetadata }
  const accounts = new Map<string, Account>();
  const sessions = new Map<string, string>(); // token -> account id
  let failNext = false;
  let counter = 0;

  const publicUser = (a: Account): AuthUser => ({ id: a.id, email: a.email, app_metadata: { provider: 'email', ...a.app_metadata } });
  const mergeMetadata = (a: Account, patch: AppMetadata) => {
    for (const [key, value] of Object.entries(patch)) {
      if (value === null) delete a.app_metadata[key];
      else a.app_metadata[key] = value;
    }
  };
  const weak = (password: string) => (password.length < 6 ? { code: 'weak_password', message: 'weak' } : null);
  const newSession = (id: string) => {
    const token = `token-${++counter}`;
    sessions.set(token, id);
    return token;
  };

  const adminAuth = {
    createUser: async (attrs: { email: string; password?: string; app_metadata?: AppMetadata }) => {
      if (attrs.password && weak(attrs.password)) return { data: { user: null }, error: weak(attrs.password) };
      const id = randomUUID();
      accounts.set(id, { id, email: attrs.email, password: attrs.password ?? null, app_metadata: { ...(attrs.app_metadata ?? {}) } });
      return { data: { user: { id } }, error: null };
    },
    inviteUserByEmail: async (email: string) => {
      const id = randomUUID();
      accounts.set(id, { id, email, password: null, app_metadata: {} });
      return { data: { user: { id } }, error: null };
    },
    deleteUser: async (id: string) => {
      accounts.delete(id);
      return { data: null, error: null };
    },
    // Like the real server: an admin may set the same password again, sets metadata by merging (null removes a key),
    // and ends the person's sessions when the password changes.
    updateUserById: async (id: string, attrs: { password?: string; app_metadata?: AppMetadata }) => {
      const account = accounts.get(id);
      if (!account) return { data: { user: null }, error: { code: 'user_not_found', status: 404, message: 'User not found' } };
      if (failNext) {
        failNext = false;
        return { data: { user: null }, error: { code: 'unexpected_failure', message: 'boom' } };
      }
      if (attrs.password !== undefined) {
        const problem = weak(attrs.password);
        if (problem) return { data: { user: null }, error: problem };
        account.password = attrs.password;
        for (const [token, owner] of sessions) if (owner === id) sessions.delete(token);
      }
      if (attrs.app_metadata) mergeMetadata(account, attrs.app_metadata);
      return { data: { user: { id } }, error: null };
    },
  };
  const tables = {
    from: () => ({
      select: () => ({
        eq: (column: string, value: string) => ({
          maybeSingle: async () => {
            const hit = [...accounts.values()].find((a) => (column === 'id' ? a.id : a.email) === value);
            return { data: hit ? { id: hit.id, email: hit.email, status: 'active' } : null, error: null };
          },
        }),
      }),
      update: () => ({ eq: () => ({ select: async () => ({ data: [{ id: 'any' }], error: null }) }) }),
      insert: async () => ({ error: null }),
    }),
  };
  const admin = { auth: { admin: adminAuth }, ...tables } as unknown as NonNullable<Server['admin']>;

  const signIn: Server['signIn'] = async (email, password) => {
    const account = [...accounts.values()].find((a) => a.email === email);
    if (!account || account.password === null || account.password !== password) {
      return { session: null, error: { code: 'invalid_credentials', message: 'Invalid login credentials' } };
    }
    let token = newSession(account.id);
    const session: UserSession = {
      getUser: async () => (sessions.has(token) && accounts.has(account.id) ? publicUser(accounts.get(account.id)!) : null),
      userAuth: {
        // Like the real server: the person's own change refuses the same password and keeps their session.
        updateUser: async ({ password: next }) => {
          if (!sessions.has(token)) return { error: { code: 'session_not_found', message: 'no session' } };
          if (account.password === next) return { error: { code: 'same_password', message: 'same' } };
          const problem = weak(next);
          if (problem) return { error: problem };
          account.password = next;
          return { error: null };
        },
        signInWithPassword: async (credentials) => {
          const again = await signIn(credentials.email, credentials.password);
          if (again.error || !again.session) return { error: again.error };
          token = newSession(account.id);
          return { error: null };
        },
      },
    };
    return { session, error: null };
  };

  return {
    admin,
    adminOrNull: (enabled) => (enabled ? admin : null),
    signIn,
    passwordMatchesCurrent: async (email, password) => ((await signIn(email, password)).session ? { kind: 'same' } : { kind: 'different' }),
    finishInvitation: async (id, password) => {
      accounts.get(id)!.password = password;
    },
    failNextPasswordSave: () => {
      failNext = true;
    },
    cleanup: async () => {},
  };
}

// ---- the real local auth server ----

function realServer(): Server {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL_DEV ?? 'http://127.0.0.1:54321';
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY_DEV ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY_DEV;
  const secret = process.env.SUPABASE_SECRET_KEY;
  assert.ok(publishable, 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY_DEV (or _ANON_KEY_DEV) must be set for the @seed scenarios');
  assert.ok(secret, 'SUPABASE_SECRET_KEY must be set for the forced-password @seed scenarios (supabase status -o env: SECRET_KEY)');
  const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
  const admin = createClient(url, secret, options);
  const created = new Set<string>();

  const track = (original: SupabaseClient['auth']['admin']) =>
    new Proxy(original, {
      get(target, prop, receiver) {
        const value = Reflect.get(target, prop, receiver);
        if (prop === 'createUser' || prop === 'inviteUserByEmail') {
          return async (...args: unknown[]) => {
            const result = await (value as (...a: unknown[]) => Promise<{ data: { user: { id: string } | null } }>).apply(target, args);
            if (result.data?.user) created.add(result.data.user.id);
            return result;
          };
        }
        return typeof value === 'function' ? value.bind(target) : value;
      },
    });
  const trackedAdmin = new Proxy(admin, {
    get(target, prop, receiver) {
      if (prop === 'auth') return new Proxy(target.auth, { get: (a, p) => (p === 'admin' ? track(a.admin) : Reflect.get(a, p)) });
      const value = Reflect.get(target, prop, receiver);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  }) as unknown as NonNullable<Server['admin']>;

  const signIn: Server['signIn'] = async (email, password) => {
    const client = createClient(url, publishable, options);
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !data.session) return { session: null, error: { code: error?.code, message: error?.message ?? 'no session' } };
    return {
      error: null,
      session: {
        getUser: async () => {
          const { data: got } = await client.auth.getUser();
          return got.user ? { id: got.user.id, email: got.user.email ?? '', app_metadata: got.user.app_metadata } : null;
        },
        userAuth: client.auth as unknown as ChangePasswordDeps['userAuth'],
      },
    };
  };

  return {
    admin: trackedAdmin,
    adminOrNull: (enabled) => (enabled ? trackedAdmin : null),
    signIn,
    passwordMatchesCurrent: async (email, password) => {
      const probe = createClient(url, publishable, options);
      const { data, error } = await probe.auth.signInWithPassword({ email, password });
      if (error) return error.code === 'invalid_credentials' ? { kind: 'different' } : { kind: 'error', code: error.code };
      await probe.auth.signOut({ scope: 'local' });
      return data.session ? { kind: 'same' } : { kind: 'error' };
    },
    finishInvitation: async (id, password) => {
      const { error } = await admin.auth.admin.updateUserById(id, { password, email_confirm: true });
      assert.equal(error, null);
    },
    failNextPasswordSave: () => {
      throw new Error('not simulated on the real server');
    },
    cleanup: async () => {
      for (const id of created) {
        await admin.from('admin_audit_log').delete().eq('target_user_id', id);
        await admin.auth.admin.deleteUser(id);
      }
      created.clear();
    },
  };
}

// ---- scenario state ----

interface World {
  server: Server;
  email?: string;
  userId?: string;
  oneTimePassword?: string;
  newPassword?: string;
  session?: UserSession | null;
  hasSecretKey: boolean;
  probeDown?: boolean;
  lastChange?: ChangePasswordResult;
}
const worlds = new WeakMap<object, World>();
const w = (world: object): World => {
  const found = worlds.get(world);
  assert.ok(found, 'scenario state missing');
  return found;
};

Before({ tags: '@forcedPassword' }, function (this: object, scenario) {
  const real = scenario.pickle.tags.some((t) => t.name === '@seed');
  worlds.set(this, { server: real ? realServer() : fakeServer(), hasSecretKey: true });
});
After({ tags: '@forcedPassword' }, async function (this: object) {
  await worlds.get(this)?.server.cleanup();
});

const inviteDeps = (s: World): InviteDeps => ({
  access: async () => ({ authorized: true, user: { id: ADMIN_ID } }),
  admin: s.server.admin,
  redirectTo: async () => 'http://localhost:3000/auth/finish-registration',
});
const changeDeps = (s: World, session: UserSession | null): ChangePasswordDeps => ({
  getUser: async () => (session ? session.getUser() : null),
  userAuth: session?.userAuth ?? ({} as ChangePasswordDeps['userAuth']),
  admin: s.server.adminOrNull(s.hasSecretKey),
  passwordMatchesCurrent: s.probeDown ? async () => ({ kind: 'error' as const }) : s.server.passwordMatchesCurrent,
});
/** The page the redirect leads to (`/auth/update-password`), as the scenarios call it. */
const PAGE_NAME = 'Choose a new password';
const FORCED_HREF = /^\/auth\/update-password\?message=password_change_required/;

async function freshUser(s: World): Promise<AuthUser> {
  assert.ok(s.session, 'the person has no session');
  const user = await s.session.getUser();
  assert.ok(user, 'the session is no longer valid');
  return user;
}

// ---- steps ----

Given('an admin created the user {string} with a one-time password', async function (this: object, email: string) {
  const s = w(this);
  const result = await inviteOrCreateUser(inviteDeps(s), 'create', { email, role: 'member' });
  assert.ok(result.ok, `create failed: ${JSON.stringify(result)}`);
  s.email = email;
  s.userId = result.userId;
  s.oneTimePassword = result.oneTimePassword;
});

Given('an admin invited the user {string} by e-mail', async function (this: object, email: string) {
  const s = w(this);
  const result = await inviteOrCreateUser(inviteDeps(s), 'invite', { email, role: 'member' });
  assert.ok(result.ok, `invite failed: ${JSON.stringify(result)}`);
  s.email = email;
  s.userId = result.userId;
});

Given('the invited user chose a password while registering', async function (this: object) {
  const s = w(this);
  s.newPassword = 'My-own#Registration-2026';
  await s.server.finishInvitation(s.userId!, s.newPassword);
  const { session, error } = await s.server.signIn(s.email!, s.newPassword);
  assert.equal(error, null);
  s.session = session;
});

When('the user signs in with the one-time password', async function (this: object) {
  const s = w(this);
  const { session, error } = await s.server.signIn(s.email!, s.oneTimePassword!);
  assert.equal(error, null, 'the one-time password must sign in');
  s.session = session;
});

Given('the user opens a password-reset link instead of signing in', async function (this: object) {
  // The link gives the person a session, as a sign-in does; they have not chosen a password yet.
  const s = w(this);
  const { session, error } = await s.server.signIn(s.email!, s.oneTimePassword!);
  assert.equal(error, null);
  s.session = session;
});

Given('the auth server cannot compare passwords right now', function (this: object) {
  w(this).probeDown = true;
});

When('the user sets a password of {int} accented letters', async function (this: object, count: number) {
  const s = w(this);
  s.lastChange = await changePassword(changeDeps(s, s.session ?? null), 'é'.repeat(count));
});

Then('opening {string} redirects to the same page with the notice', function (path: string) {
  const decision = forcedPasswordDecision({ method: 'GET', pathname: path, search: '' });
  assert.equal(decision.kind, 'redirect');
  assert.match((decision as { href: string }).href, FORCED_HREF);
  assert.equal(forcedPasswordDecision({ method: 'GET', pathname: path, search: '?message=password_change_required' }).kind, 'allow');
});

Given('the server has no secret key', function (this: object) {
  w(this).hasSecretKey = false;
});

Then('they are sent to {string} before anything else', async function (this: object, page: string) {
  assert.equal(page, PAGE_NAME);
  const user = await freshUser(w(this));
  assert.equal(mustChangePassword(user), true);
  const decision = forcedPasswordDecision({ method: 'GET', pathname: '/', search: '' });
  assert.equal(decision.kind, 'redirect');
  assert.match((decision as { href: string }).href, FORCED_HREF);
});

Then('every other page redirects there until they have changed it', async function (this: object) {
  assert.equal(mustChangePassword(await freshUser(w(this))), true);
  for (const path of ['/', '/songs', '/library', '/account/settings', '/admin/users', '/auth/login']) {
    const decision = forcedPasswordDecision({ method: 'GET', pathname: path, search: '' });
    assert.equal(decision.kind, 'redirect', path);
    assert.match((decision as { href: string }).href, FORCED_HREF, path);
  }
});

Then('server actions, other API calls and the data API are refused for them', async function (this: object) {
  assert.equal(mustChangePassword(await freshUser(w(this))), true);
  for (const [method, path] of [['POST', '/songs/abc'], ['POST', '/auth/update-password'], ['PUT', '/supabase-api/auth/v1/user'], ['GET', '/supabase-api/rest/v1/songs']] as const) {
    assert.equal(forcedPasswordDecision({ method, pathname: path, search: '' }).kind, 'deny', `${method} ${path}`);
  }
});

Then('the password page, its endpoint and signing out still work', function () {
  for (const [method, path, search] of [['GET', '/auth/update-password', '?message=password_change_required'], ['POST', '/auth/update-password/submit', ''], ['POST', '/supabase-api/auth/v1/logout', '']] as const) {
    assert.equal(forcedPasswordDecision({ method, pathname: path, search }).kind, 'allow', `${method} ${path}`);
  }
});

When('the user sets a new password', async function (this: object) {
  const s = w(this);
  s.newPassword = 'My-own#Pass-2026-xyz';
  s.lastChange = await changePassword(changeDeps(s, s.session ?? null), s.newPassword);
});

When('the user sets the one-time password as the new password', async function (this: object) {
  const s = w(this);
  s.lastChange = await changePassword(changeDeps(s, s.session ?? null), s.oneTimePassword);
});

When('the auth server fails while saving the new password', async function (this: object) {
  const s = w(this);
  s.server.failNextPasswordSave();
  s.newPassword = 'My-own#Pass-2026-xyz';
  s.lastChange = await changePassword(changeDeps(s, s.session ?? null), s.newPassword);
});

When('a caller who is not signed in sets a new password', async function (this: object) {
  const s = w(this);
  s.lastChange = await changePassword(changeDeps(s, null), 'My-own#Pass-2026-xyz');
});

Then('the change is refused with {string}', function (this: object, error: string) {
  assert.deepEqual(w(this).lastChange, { ok: false, error });
});

Then('they reach the app and are still signed in', async function (this: object) {
  const s = w(this);
  assert.equal(s.lastChange?.ok, true, JSON.stringify(s.lastChange));
  assert.equal((s.lastChange as { signedIn: boolean }).signedIn, true);
  // The proxy applies the rule only to a flagged person: the auth server must now answer without the flag.
  assert.equal(mustChangePassword(await freshUser(s)), false);
});

Then('the one-time password no longer works', async function (this: object) {
  const s = w(this);
  const { error } = await s.server.signIn(s.email!, s.oneTimePassword!);
  assert.equal(error?.code, 'invalid_credentials');
});

Then('the new password works', async function (this: object) {
  const s = w(this);
  const { session, error } = await s.server.signIn(s.email!, s.newPassword!);
  assert.equal(error, null);
  assert.equal(mustChangePassword(await session!.getUser()), false);
});

Then('the new password no longer works', async function (this: object) {
  const s = w(this);
  const { error } = await s.server.signIn(s.email!, s.newPassword!);
  assert.equal(error?.code, 'invalid_credentials');
});

Then('they still must choose a new password', async function (this: object) {
  assert.equal(mustChangePassword(await freshUser(w(this))), true);
});

Then('the one-time password still works and they still must choose a new password', async function (this: object) {
  const s = w(this);
  const { session, error } = await s.server.signIn(s.email!, s.oneTimePassword!);
  assert.equal(error, null);
  assert.equal(mustChangePassword(await session!.getUser()), true);
});

When('an admin regenerates the one-time password for the user', async function (this: object) {
  const s = w(this);
  const deps: RegenerateOtpDeps = { access: async () => ({ authorized: true, user: { id: ADMIN_ID } }), admin: s.server.admin };
  const result = await regenerateUserOtp(deps, s.userId);
  assert.ok(result.ok, JSON.stringify(result));
  s.oneTimePassword = result.oneTimePassword;
});

Then("the user's next request redirects to {string}", async function (this: object, page: string) {
  assert.equal(page, PAGE_NAME);
  const s = w(this);
  const { session, error } = await s.server.signIn(s.email!, s.oneTimePassword!);
  assert.equal(error, null);
  const user = await session!.getUser();
  assert.equal(mustChangePassword(user), true);
  assert.match((forcedPasswordDecision({ method: 'GET', pathname: '/songs', search: '' }) as { href: string }).href, FORCED_HREF);
});

Then('they are never sent to {string}', async function (this: object, page: string) {
  assert.equal(page, PAGE_NAME);
  const s = w(this);
  const user = await freshUser(s);
  assert.equal(mustChangePassword(user), false);
  assert.equal(Object.hasOwn(user.app_metadata, 'must_change_password'), false);
});
