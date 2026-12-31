// @vitest-environment jsdom
// Story 4.3.7 (#363): the badge in the header that shows the app is offline.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';
import OfflineBadge from '@/components/offline/OfflineBadge';

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ locale: 'en', t: (key: string) => (DICTIONARIES.en as Record<string, string>)[key] ?? key }),
}));

const mount = (forced: ConnectionState) => render(<OfflineModeProvider forced={forced}><OfflineBadge /></OfflineModeProvider>);

afterEach(cleanup);

describe('OfflineBadge', () => {
  it('shows nothing while online', () => {
    mount('online');
    expect(screen.queryByTestId('offline-badge')).toBeNull();
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('is there when %s and says Offline', (forced) => {
    mount(forced);
    const badge = screen.getByTestId('offline-badge');
    expect(badge.textContent).toBe('Offline');
  });
});
