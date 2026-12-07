// #845: where a person goes right after signing in. A member without a name is asked for it once;
// anything unclear (no session, an error) lets them through, so this step can never lock anyone out.
import { describe, expect, it, vi } from 'vitest';
import * as registration from '@/lib/auth/registration';

type Profile = { full_name: string | null } | null;
const client = (opts: { user?: boolean; profile?: Profile; error?: unknown; throws?: boolean } = {}) => ({
  auth: {
    getUser: vi.fn(async () => {
      if (opts.throws) throw new Error('network');
      return { data: { user: opts.user === false ? null : { id: 'u1' } } };
    }),
  },
  from: vi.fn(() => ({
    select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: opts.profile ?? null, error: opts.error ?? null }) }) }),
  })),
});

const destination = async (c: ReturnType<typeof client>, next: string | null) => {
  const decide = (registration as unknown as Record<string, unknown>).signInDestination;
  expect(typeof decide, 'registration exports signInDestination').toBe('function');
  return (decide as (c: unknown, next: unknown) => Promise<string>)(c, next);
};

describe('signInDestination', () => {
  it.each([null, '', '   '])('asks a member without a name (%j) and keeps the page', async (full_name) => {
    expect(await destination(client({ profile: { full_name } }), '/songs/abc')).toBe('/auth/finish-registration?asked=sign-in&next=%2Fsongs%2Fabc');
  });

  it('lets a member with a name through, also to an admin page', async () => {
    expect(await destination(client({ profile: { full_name: 'Ann' } }), '/admin/users')).toBe('/admin/users');
  });

  it.each([
    ['there is no session', { user: false }],
    ['there is no profile row', { profile: null }],
    ['the profile cannot be read', { error: { code: '42501' } }],
    ['the auth server cannot be reached', { throws: true }],
  ])('lets the person through when %s', async (_name, opts) => {
    expect(await destination(client(opts), '/songs/abc')).toBe('/songs/abc');
  });

  // #715 review: a forced password change that ends signed out sends the person to sign in with the decision step
  // as the return page; the page that step was carrying is where they meant to go.
  it.each([
    ['/auth/continue?next=/songs/abc', '/songs/abc'],
    ['/auth/continue?next=%2Fauth%2Fcontinue%3Fnext%3D%252Fsongs%252Fabc', '/songs/abc'],
    ['/auth/%63ontinue?next=/songs/abc', '/songs/abc'],
    ['/auth/continue?next=//evil.example', '/'],
    ['/auth/continue?next=https://evil.example', '/'],
    ['/auth/continue?next=/auth/continue', '/'],
  ])('keeps the page that the decision step was carrying (%s)', async (next, expected) => {
    expect(await destination(client({ profile: { full_name: 'Ann' } }), next)).toBe(expected);
  });

  it.each(['//evil.example', 'https://evil.example', '/\\evil.example', '/auth/continue', null])(
    'never goes off-site or in a circle (next=%j)',
    async (next) => {
      expect(await destination(client({ profile: { full_name: 'Ann' } }), next)).toBe('/');
    },
  );
});
