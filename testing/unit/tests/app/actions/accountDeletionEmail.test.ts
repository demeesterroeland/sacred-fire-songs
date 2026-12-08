// Story 3.6.14 (#912): the person whose account will be deleted gets an e-mail that says how to stop it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SUPPORTED_LOCALES, type Locale } from '@/lib/i18n';
import type { OutgoingMail } from '@/lib/notifications/mailer';

const mocks = vi.hoisted(() => ({
  userId: '',
  locale: 'en',
  request: vi.fn(),
  send: vi.fn(),
  later: [] as Array<() => Promise<void>>,
}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/headers', () => ({ headers: async () => new Headers({ host: 'forged.example' }) }));
vi.mock('next/server', () => ({ after: (work: () => Promise<void>) => mocks.later.push(work) }));
vi.mock('@/lib/i18n/server', () => ({ getServerLocale: async () => mocks.locale }));
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: mocks.userId } } }), signOut: async () => ({ error: null }) },
  }),
}));
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: () => ({}) }));
vi.mock('@/lib/admin/accountDeletion', () => ({ requestAccountDeletion: mocks.request, cancelAccountDeletion: vi.fn() }));
vi.mock('@/lib/notifications/mailer', () => ({ sendMail: mocks.send }));

import { requestAccountDeletionAction } from '@/app/actions/accountDeletion';

const ME = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
const OTHER = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';

/** Asks for the deletion, runs what was planned for after the response, and returns the mails. */
async function mailsAfterRequest(targetId: string): Promise<OutgoingMail[]> {
  await expect(requestAccountDeletionAction(targetId, ' mia@sfs.example ')).resolves.toMatchObject({ ok: true });
  expect(mocks.send).not.toHaveBeenCalled();
  for (const work of mocks.later) await work();
  return mocks.send.mock.calls.map(([mail]) => mail);
}

beforeEach(() => {
  vi.stubEnv('CRON_SECRET', 's'.repeat(40));
  vi.stubEnv('SUPABASE_SECRET_KEY', 'key');
  vi.stubEnv('OPERATOR_NAME', 'Fire Circle');
  vi.stubEnv('OPERATOR_CONTACT_EMAIL', 'help@example.org');
  vi.stubEnv('SITE_URL', 'https://songs.example.org/');
  mocks.userId = ME;
  mocks.locale = 'en';
  mocks.later.length = 0;
  mocks.send.mockReset().mockResolvedValue(true);
  mocks.request.mockReset().mockResolvedValue({ ok: true, deleteAfter: '2026-12-22T10:00:00Z' });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('e-mail about the deletion of an account', () => {
  it('tells a member what happens, when, and whom to contact to stop it', async () => {
    const mails = await mailsAfterRequest(ME);
    expect(mails).toHaveLength(1);
    const [{ to, subject, text, html }] = mails;
    expect(to).toEqual({ name: '', address: 'mia@sfs.example' });
    expect(subject).toBe('Your account on Sacred Fire Songs will be deleted');
    for (const part of [
      'You asked to delete your account',
      'December 22, 2026',
      'Fire Circle, help@example.org',
      'without your name',
      'recordings you uploaded',
    ]) {
      expect(text).toContain(part);
      expect(html).toContain(part);
    }
  });

  it('says that an admin asked for it, in the default language: the language of the admin says nothing', async () => {
    mocks.locale = 'nl';
    const [mail] = await mailsAfterRequest(OTHER);
    expect(mail?.text).toContain('An admin asked to delete your account');
    expect(mail?.text).not.toContain('You asked');
  });

  it('leaves the contact line out when the operator has no e-mail address', async () => {
    vi.stubEnv('OPERATOR_CONTACT_EMAIL', '');
    const [mail] = await mailsAfterRequest(ME);
    expect(mail?.text).toContain('keep your account');
    expect(mail?.text).not.toContain('Fire Circle');
  });

  describe('button to keep the account', () => {
    const LINK = /https:\/\/songs\.example\.org\/auth\/keep-account\?account=([0-9a-f-]{36})&token=([0-9a-f]{64})/;

    it('is there for somebody who asked for it themselves, in the text version too', async () => {
      const [mail] = await mailsAfterRequest(ME);
      const [link, account] = mail?.text.match(LINK) ?? [];
      expect(account).toBe(ME);
      expect(mail?.html).toContain(`href="${link?.replace('&', '&amp;')}"`);
      expect(mail?.html).toContain('>Keep my account</a>');
      expect(mail?.text).not.toContain('Contact an admin before');
    });

    it('has another token for another request: an old e-mail stops working', async () => {
      const [first] = await mailsAfterRequest(ME);
      mocks.later.length = 0;
      mocks.send.mockClear();
      mocks.request.mockResolvedValue({ ok: true, deleteAfter: '2026-12-23T10:00:00Z' });
      const [second] = await mailsAfterRequest(ME);
      expect(first?.text).toMatch(LINK);
      expect(second?.text).toMatch(LINK);
      expect(second?.text.match(LINK)?.[2]).not.toBe(first?.text.match(LINK)?.[2]);
    });

    it.each([
      ['an admin asked for it', OTHER, 'https://songs.example.org'],
      ['the site address is not set', ME, ''],
    ])('is not there when %s: then an admin can undo it', async (_why, target, siteUrl) => {
      vi.stubEnv('SITE_URL', siteUrl);
      const [mail] = await mailsAfterRequest(target);
      expect(`${mail?.text}${mail?.html}`).not.toMatch(/keep-account|forged/);
      expect(mail?.text).toContain('An admin can undo the deletion until then');
    });
  });

  it.each(SUPPORTED_LOCALES.map((l) => [l]))('writes to a member in their own language (%s)', async (locale: Locale) => {
    mocks.locale = locale;
    const [mail] = await mailsAfterRequest(ME);
    expect(mail?.html).toContain(`<html lang="${locale}">`);
    expect(`${mail?.subject} ${mail?.text}`).not.toMatch(/\{\w+\}|email\.accountDeletion/);
    expect(mail?.text.includes('You asked to delete')).toBe(locale === 'en');
  });

  it('sends nothing after a refusal', async () => {
    mocks.request.mockResolvedValue({ ok: false, code: 'confirmation' });
    await requestAccountDeletionAction(ME, 'x');
    expect(mocks.later).toHaveLength(0);
  });

  it('keeps the request when the mail cannot be sent, and logs no address', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.send.mockRejectedValue(Object.assign(new Error('550 mia@sfs.example unknown'), { code: 'EENVELOPE' }));
    expect(await mailsAfterRequest(ME)).toHaveLength(1);
    expect(logged).toHaveBeenCalled();
    expect(JSON.stringify(logged.mock.calls)).not.toContain('mia@');
  });
});
