// @vitest-environment jsdom
/**
 * A visitor with another language than the server rendered: normally the server pages follow. The offline shell
 * (Story 4.3.5, #361) has no server to ask; asking anyway reloaded the page without end.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';

const refresh = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));

import { LocaleProvider, useLocale } from '@/context/LocaleContext';

const Text = () => <p>{useLocale().t('nav.songs')}</p>;

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  refresh.mockClear();
  localStorage.clear();
});

describe.each([
  [true, 4],
  [false, 0],
])('with followServer %s', (followServer, refreshes) => {
  it(`shows the visitor's language and refreshes ${refreshes} times`, () => {
    vi.useFakeTimers();
    localStorage.setItem('sacred-fire-songs-locale', 'nl');
    render(
      <LocaleProvider serverLocale="en" followServer={followServer}>
        <Text />
      </LocaleProvider>
    );
    act(() => void vi.advanceTimersByTime(10_000));
    screen.getByText('Liederen');
    expect(refresh).toHaveBeenCalledTimes(refreshes);
  });
});
