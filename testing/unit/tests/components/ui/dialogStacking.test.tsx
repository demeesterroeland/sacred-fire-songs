// @vitest-environment jsdom
// #844: a dialog is never under its own overlay. Browser extensions (password managers) reorder the
// children of <body>; with overlay and content side by side at the same z-index the content then sits
// behind the overlay. jsdom does no layout, so these tests check the rule that makes it impossible:
// the content is a child of its overlay (a child always paints above its parent).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BottomSheet, BottomSheetContent } from '@/components/ui/bottom-sheet';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import DeleteConfirmationModal from '@/components/common/DeleteConfirmationModal';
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

describe('Dialog closing still works with the content inside the overlay (#844)', () => {
  function openDialog() {
    const onOpenChange = vi.fn();
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Invite user</DialogTitle>
          <input aria-label="E-mail address" />
        </DialogContent>
      </Dialog>,
    );
    return { onOpenChange, overlay: document.querySelector('[data-slot="dialog-overlay"]')! };
  }
  /** Radix starts listening for outside presses one tick after the dialog mounts. */
  const nextTick = () => new Promise((resolve) => setTimeout(resolve, 0));
  const press = (target: Element) => {
    fireEvent.pointerDown(target, { button: 0 });
    fireEvent.mouseDown(target, { button: 0 });
    fireEvent.pointerUp(target, { button: 0 });
    fireEvent.mouseUp(target, { button: 0 });
    fireEvent.click(target, { button: 0 });
  };

  it('a press on the overlay closes it', async () => {
    const { onOpenChange, overlay } = openDialog();
    await nextTick();
    press(overlay);
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it('a press inside the content does not close it', async () => {
    const { onOpenChange } = openDialog();
    await nextTick();
    press(screen.getByLabelText('E-mail address'));
    await nextTick();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('Escape closes it and focus starts inside', async () => {
    const { onOpenChange } = openDialog();
    await waitFor(() => expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true));
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe('Bottom sheet stacking (#844)', () => {
  it('renders the sheet inside its backdrop', () => {
    render(
      <BottomSheet open>
        <BottomSheetContent title="Song actions">Actions</BottomSheetContent>
      </BottomSheet>,
    );
    const overlay = document.querySelector('[data-sheet-overlay]')!;
    expect(overlay.contains(screen.getByRole('dialog'))).toBe(true);
  });
});

describe('Delete confirmation stacking (#844)', () => {
  it('renders the confirmation inside its overlay', () => {
    render(<DeleteConfirmationModal isOpen onClose={vi.fn()} onConfirm={vi.fn()} title="Delete take?" message="Remove Take 1?" />);
    const overlay = screen.getByTestId('delete-confirmation-overlay');
    expect(overlay.contains(screen.getByRole('alertdialog'))).toBe(true);
  });

  it('on top of a sheet it is a later, higher layer of its own, not a part of the sheet', () => {
    render(
      <>
        <BottomSheet open>
          <BottomSheetContent title="Take actions">Actions</BottomSheetContent>
        </BottomSheet>
        <DeleteConfirmationModal isOpen onClose={vi.fn()} onConfirm={vi.fn()} title="Delete take?" message="Remove Take 1?" />
      </>,
    );
    const sheet = document.querySelector('[data-sheet-overlay]')!;
    const confirmation = screen.getByTestId('delete-confirmation-overlay');
    expect(sheet.contains(confirmation)).toBe(false);
    expect(confirmation.className).toContain('z-[70]');
    expect(sheet.className).toContain('z-50');
  });
});
