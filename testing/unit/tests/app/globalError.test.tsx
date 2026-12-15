/**
 * Issue #950: when the root layout itself fails, `app/global-error.tsx` replaces the whole document. A test file of
 * its own: it renders into the document, which React only listens to when no other root was mounted in it before.
 */
// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import GlobalError from '@/app/global-error';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('app/global-error.tsx', () => {
  it("works without the app's providers, in the visitor's language", () => {
    localStorage.setItem('sacred-fire-songs-locale', 'nl');
    const retry = vi.fn();
    // It renders its own <html> and <body>, so it needs the whole document.
    render(<GlobalError error={new Error('boom')} retry={retry} />, { container: document, baseElement: document.documentElement });
    expect(document.documentElement.lang).toBe('nl');
    expect(screen.getByRole('heading').textContent).toBe('Er ging iets mis');
    fireEvent.click(screen.getByRole('button', { name: 'Opnieuw proberen' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
