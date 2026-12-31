// @vitest-environment jsdom
// Story 4.3.7 (#363): what a YouTube, Spotify or SoundCloud embed, or the recordings, show instead while offline.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';
import OfflineMediaNotice, { type OfflineMediaKind } from '@/components/offline/OfflineMediaNotice';

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ locale: 'en', t: (key: string) => (DICTIONARIES.en as Record<string, string>)[key] ?? key }),
}));

afterEach(cleanup);

describe('OfflineMediaNotice', () => {
  it.each<[OfflineMediaKind, string]>([
    ['youtube', 'YouTube'],
    ['spotify', 'Spotify'],
    ['soundcloud', 'SoundCloud'],
    ['recordings', 'Recordings'],
  ])('a %s block names itself and says "Not available offline"', (kind, title) => {
    render(<OfflineMediaNotice kind={kind} />);
    const notice = screen.getByTestId(`offline-media-${kind}`);
    expect(screen.getByRole('heading', { name: title })).toBeTruthy();
    expect(notice.textContent).toContain('Not available offline');
  });

  it('holds no embed and no spinner', () => {
    const { container } = render(<OfflineMediaNotice kind="youtube" />);
    expect(container.querySelector('iframe')).toBeNull();
    expect(container.querySelector('.animate-spin')).toBeNull();
  });
});
