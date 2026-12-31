// @vitest-environment jsdom
// Story 4.3.7 (#363): a link to a save screen is greyed out with the hint while offline, not hidden.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';
import { WriteLink } from '@/components/offline/WriteLink';
import { Button } from '@/components/ui/button';

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ locale: 'en', t: (key: string) => (DICTIONARIES.en as Record<string, string>)[key] ?? key }),
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a>,
}));

const mount = (forced: ConnectionState, onClick = vi.fn()) =>
  render(
    <OfflineModeProvider forced={forced}>
      <WriteLink href="/songs/add" className="row" onClick={onClick}>Add Song</WriteLink>
    </OfflineModeProvider>,
  );

afterEach(cleanup);

describe('WriteLink', () => {
  it('is an ordinary link while online', () => {
    const onClick = vi.fn();
    mount('online', onClick);
    const link = screen.getByRole('link', { name: 'Add Song' });
    expect(link.getAttribute('href')).toBe('/songs/add');
    expect(link.hasAttribute('aria-disabled')).toBe(false);
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('is greyed out with the hint, not hidden, when %s', (forced) => {
    const onClick = vi.fn();
    mount(forced, onClick);
    const item = screen.getByText('Add Song');
    expect(item.getAttribute('aria-disabled')).toBe('true');
    expect(item.getAttribute('title')).toBe('Not available offline');
    expect(item.getAttribute('href')).toBeNull();
    expect(item.className).toContain('row');
    expect(item.className).toContain('opacity-50');
    fireEvent.click(item);
    expect(onClick).not.toHaveBeenCalled();
    // Still a link that the keyboard reaches, so a screen reader can read why it does nothing.
    expect(screen.getByRole('link', { name: 'Add Song' })).toBe(item);
    expect(item.tabIndex).toBe(0);
  });
});

describe('a disabled Button with a reason', () => {
  it('lets the mouse reach it, or the browser never shows the reason', () => {
    render(<><Button disabled title="Not available offline">Save</Button><Button disabled>Busy</Button></>);
    expect(screen.getByRole('button', { name: 'Save' }).className).not.toContain('disabled:pointer-events-none');
    expect(screen.getByRole('button', { name: 'Busy' }).className).toContain('disabled:pointer-events-none');
  });
});
