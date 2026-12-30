// @vitest-environment jsdom
/** #715 review: a password chosen in Account settings counts, so the name step does not ask for one again. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';

const dict = DICTIONARIES.en as Record<string, string>;
const updateUser = vi.fn(async () => ({ error: null }));

vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ t: (k: string) => dict[k] ?? k }) }));
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ auth: { updateUser } }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

import SecuritySettings from '@/components/account/settings/SecuritySettings';
import type { User } from '@supabase/supabase-js';

afterEach(cleanup);

describe('SecuritySettings: changing the password', () => {
  it('records `password_set` in the same call as the new password', async () => {
    render(<SecuritySettings user={{ id: 'u1', email: 'mia@sfs.example' } as User} />);
    for (const id of ['security-new-password', 'security-confirm-password']) {
      fireEvent.change(document.getElementById(id) as HTMLInputElement, { target: { value: 'My-own#Pass-2026' } });
    }
    fireEvent.click(screen.getByRole('button', { name: dict['settings.security.updatePassword'] }));

    await waitFor(() => expect(updateUser).toHaveBeenCalledTimes(1));
    expect(updateUser).toHaveBeenCalledWith({ password: 'My-own#Pass-2026', data: { password_set: true } });
  });
});
