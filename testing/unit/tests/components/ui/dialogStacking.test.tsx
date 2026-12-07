// @vitest-environment jsdom
// #844: a dialog is never under its own overlay. Browser extensions (password managers) reorder the
// children of <body>; with overlay and content side by side at the same z-index the content then sits
// behind the overlay. jsdom does no layout, so these tests check the rule that makes it impossible:
// the content is a child of its overlay (a child always paints above its parent).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { DICTIONARIES } from '@/lib/i18n';

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ t: (k: string) => (DICTIONARIES.en as Record<string, string>)[k] ?? k }),
}));

afterEach(cleanup);

describe('Dialog stacking (#844)', () => {
  it('renders the content inside its overlay, so the order in <body> cannot put it underneath', () => {
    render(
      <Dialog open>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Invite user</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    const overlay = document.querySelector('[data-slot="dialog-overlay"]')!;
    expect(overlay.contains(screen.getByRole('dialog'))).toBe(true);
  });
});
