import { test, expect, type Page } from '@playwright/test';
import { localClient } from '../../../../scripts/db/lib/localDatabase.mjs';
import { ROLES } from '../../fixtures/roles';

/**
 * Story 3.6.2 (#275), review of PR #679: the whole invite journey in a real browser.
 * Admin invites -> the mail in the local mail catcher -> the link signs the invited user in on
 * /auth/finish-registration -> they choose a name and a password -> they are signed in as a Member.
 * Gherkin: testing/bdd/features/admin/admin-invite-users.feature.
 *
 * Needs the local Supabase stack with its mail catcher (supabase/config.toml [local_smtp]) restarted
 * after `npm run emails:build`, so it renders docs/design/emails/invite.html, and the app started with
 * SUPABASE_SECRET_KEY (and SITE_URL in a production build). The hosted CI database has no mail catcher
 * and no secret key: the spec skips itself there instead of failing.
 */
const MAIL_API = process.env.E2E_MAIL_API ?? 'http://127.0.0.1:54324/api/v1';
const DATABASE_URL = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';
const PASSWORD = 'E2e-Invite-Passw0rd!';

interface MailSummary { ID: string }

async function inviteMailBody(address: string): Promise<string> {
  for (let i = 0; i < 40; i++) {
    const res = await fetch(`${MAIL_API}/search?query=${encodeURIComponent(`to:${address}`)}`);
    const { messages } = (await res.json()) as { messages?: MailSummary[] };
    if (messages?.length) {
      const msg = await (await fetch(`${MAIL_API}/message/${messages[0].ID}`)).json();
      return `${msg.Text ?? ''}\n${msg.HTML ?? ''}`;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`No mail for ${address}`);
}

async function cleanup(email: string) {
  const client = localClient({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    await client.query(`DELETE FROM public.admin_audit_log WHERE details->>'email' = $1`, [email]);
    await client.query(`DELETE FROM auth.users WHERE email = $1`, [email]);
  } finally {
    await client.end();
  }
}

test.describe('Admin invites a user and the user signs in (#275)', () => {
  test.use({ storageState: ROLES.admin.storage });

  test('invite -> mail link -> choose a password -> signed in as a Member', async ({ page, browser, baseURL }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium-desktop-headless', 'one browser is enough');
    test.skip(!(await fetch(`${MAIL_API}/messages`).then((r) => r.ok).catch(() => false)), 'no local mail catcher');

    const email = `invite-e2e-${Date.now()}@sfs.example`;
    await fetch(`${MAIL_API}/messages`, { method: 'DELETE' });
    try {
      // 1. The admin invites the user as a Member.
      await page.goto('/admin/users');
      await page.getByRole('button', { name: 'Invite user' }).click();
      const dialog = page.getByTestId('admin-invite-dialog');
      await dialog.getByLabel('E-mail address').fill(email);
      await dialog.getByRole('radio', { name: 'Member' }).click();
      await dialog.getByRole('button', { name: 'Send invitation' }).click();
      const outcome = dialog.locator('[role="status"], [role="alert"]');
      await expect(outcome).toBeVisible();
      const text = (await outcome.textContent()) ?? '';
      test.skip(/secret key is not configured|SITE_URL/i.test(text), 'the app under test has no SUPABASE_SECRET_KEY / SITE_URL');
      expect(text).toContain(`Invitation sent to ${email}`);

      // 2. The mail carries the /auth/confirm link with the token hash (not an implicit-flow #access_token link).
      const body = await inviteMailBody(email);
      const raw = body.match(/https?:\/\/[^\s"'<>]+\/auth\/confirm\?[^\s"'<>]+/)?.[0];
      test.skip(!raw, 'the local stack still renders the default invite template: restart it (npx supabase stop && npx supabase start)');
      const emailed = new URL(raw!.replace(/&amp;/g, '&'));
      expect(emailed.searchParams.get('type')).toBe('invite');
      expect(emailed.searchParams.get('token_hash')).toMatch(/\S/);

      // 3. Another browser (no admin session) follows the link on the app under test. The auth server
      // builds the link from its own site URL, so the origin is rewritten onto the app under test.
      const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
      const invited = await context.newPage();
      try {
        await invited.goto(`${baseURL}/auth/confirm${emailed.search}`);
        await invited.waitForURL((url) => url.pathname === '/auth/finish-registration');
        await invited.getByLabel('What should we call you?').fill('Invited Person');
        await invited.getByLabel('Password', { exact: true }).fill(PASSWORD);
        await invited.getByLabel('Confirm Password').fill(PASSWORD);
        await invited.getByRole('button', { name: /Finish Setup/ }).click();
        await invited.waitForURL((url) => url.pathname === '/');

        // 4. Signed in as a Member: the admin area answers "Access Denied" instead of sending them to log in.
        await invited.goto('/admin/users');
        await expect(invited.getByRole('heading', { name: 'Access Denied' })).toBeVisible();
      } finally {
        await context.close();
      }
    } finally {
      await cleanup(email);
    }
  });
});

/**
 * #844: what a password manager extension does to keep its inline menu the last child of <body> (see
 * `processContainerElementMutation` in bitwarden/clients): whatever is appended after the menu element is
 * moved in front of it. Overlay and content that are two children of <body> end up in reverse order.
 */
async function addPasswordManagerMenu(page: Page) {
  await page.evaluate(() => {
    const menu = document.createElement('div');
    menu.setAttribute('data-e2e-extension-menu', '');
    document.body.appendChild(menu);
    new MutationObserver(() => {
      const last = document.body.lastElementChild;
      if (last && last !== menu) document.body.insertBefore(last, menu);
    }).observe(document.body, { childList: true });
  });
}

async function openInviteDialog(page: Page) {
  await page.goto('/admin/users');
  // The extension adds its menu element after the page has loaded and before the dialog opens.
  await expect(page.getByRole('button', { name: 'Invite user' })).toBeEnabled();
  await addPasswordManagerMenu(page);
  await page.getByRole('button', { name: 'Invite user' }).click();
  const dialog = page.getByTestId('admin-invite-dialog');
  await expect(dialog).toBeVisible();
  return dialog;
}

test.describe('Dialogs stay usable when the DOM order changes (#844) @smoke', () => {
  test.use({ storageState: ROLES.admin.storage });

  test('the e-mail field can be clicked and typed in', { tag: '@scenario:844-content-above-overlay' }, async ({ page }) => {
    const dialog = await openInviteDialog(page);
    const email = dialog.getByLabel('E-mail address');

    // A real click: Playwright refuses it while the overlay is on top of the field.
    await email.click({ timeout: 5000 });
    await page.keyboard.type('someone@sfs.example');

    await expect(email).toHaveValue('someone@sfs.example');
    await expect(dialog).toBeVisible();
  });

  test('clicking outside closes the dialog', { tag: '@scenario:844-click-outside-closes' }, async ({ page }) => {
    const dialog = await openInviteDialog(page);

    await page.mouse.click(8, 8);

    await expect(dialog).toBeHidden();
  });
});
