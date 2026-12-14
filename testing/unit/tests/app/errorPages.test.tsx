/**
 * Issue #950: a page that fails while rendering shows a message with "Try again" instead of a blank screen.
 * `app/error.tsx` is Next.js' boundary below the root layout, `app/global-error.tsx` the one for the layout itself.
 */
// @vitest-environment jsdom
/// <reference types="vite/client" />
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import type { ComponentType } from 'react';
import { LocaleProvider } from '@/context/LocaleContext';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

type Boundary = ComponentType<{ error: unknown; retry: () => void }>;
const boundaries = import.meta.glob<{ default: Boundary }>('/app/{error,global-error}.tsx');

async function load(name: 'error' | 'global-error'): Promise<Boundary> {
  const module = boundaries[`/app/${name}.tsx`];
  expect(Object.keys(boundaries), `app/${name}.tsx`).toContain(`/app/${name}.tsx`);
  return (await module()).default;
}

afterEach(cleanup);

describe('app/error.tsx', () => {
  it('says that something went wrong and tries again on request', async () => {
    const ErrorPage = await load('error');
    const retry = vi.fn();
    render(
      <LocaleProvider serverLocale="en">
        <ErrorPage error={new Error('boom: internal detail')} retry={retry} />
      </LocaleProvider>,
    );
    expect(screen.getByRole('heading').textContent).toBe('Something went wrong');
    expect(document.body.textContent).not.toContain('internal detail');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
