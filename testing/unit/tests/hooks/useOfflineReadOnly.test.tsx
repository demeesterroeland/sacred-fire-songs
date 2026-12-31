// @vitest-environment jsdom
// Story 4.3.7 (#363): the one hook every write entry point asks before it saves anything.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';
import { useOfflineReadOnly } from '@/hooks/useOfflineReadOnly';

const dict = { en: DICTIONARIES.en as Record<string, string>, nl: DICTIONARIES.nl as Record<string, string> };
const locale = vi.hoisted(() => ({ current: 'en' as 'en' | 'nl' }));
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ locale: locale.current, t: (key: string) => dict[locale.current][key] ?? key }),
}));

function Probe() {
  const { readOnly, hint } = useOfflineReadOnly();
  return <p data-testid="probe">{`${readOnly}|${hint}`}</p>;
}

const shown = (forced?: ConnectionState) => {
  render(<OfflineModeProvider forced={forced}><Probe /></OfflineModeProvider>);
  return screen.getByTestId('probe').textContent;
};

afterEach(() => {
  cleanup();
  locale.current = 'en';
});

describe('useOfflineReadOnly', () => {
  it('lets everything through while online', () => {
    expect(shown('online')).toBe('false|undefined');
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('is read-only with the hint when %s', (forced) => {
    expect(shown(forced)).toBe('true|Not available offline');
  });

  it('says the hint in the language of the user', () => {
    locale.current = 'nl';
    expect(shown('offline')).toBe('true|Niet beschikbaar offline');
  });

  it('lets everything through without a provider', () => {
    render(<Probe />);
    expect(screen.getByTestId('probe').textContent).toBe('false|undefined');
  });
});
