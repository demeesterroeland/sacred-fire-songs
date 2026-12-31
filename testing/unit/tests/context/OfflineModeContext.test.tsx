// @vitest-environment jsdom
// Story 4.3.7 (#363): the connection state of the app. Only navigator.onLine and the online/offline events drive it in
// the normal app; the offline shell forces a state.
import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { OfflineModeProvider, useOfflineMode, type ConnectionState } from '@/context/OfflineModeContext';

function Probe() {
  const { state, readOnly } = useOfflineMode();
  return <p data-testid="probe">{`${state}|${readOnly}`}</p>;
}

function setOnLine(value: boolean) {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, value });
}

const shown = () => screen.getByTestId('probe').textContent;

afterEach(() => {
  cleanup();
  setOnLine(true);
});

describe('OfflineModeContext', () => {
  it('is online and writable without a provider', () => {
    render(<Probe />);
    expect(shown()).toBe('online|false');
  });

  it('starts from navigator.onLine', () => {
    setOnLine(false);
    render(<OfflineModeProvider><Probe /></OfflineModeProvider>);
    expect(shown()).toBe('offline|true');
  });

  it('follows the offline and online events', () => {
    render(<OfflineModeProvider><Probe /></OfflineModeProvider>);
    expect(shown()).toBe('online|false');
    act(() => {
      setOnLine(false);
      window.dispatchEvent(new Event('offline'));
    });
    expect(shown()).toBe('offline|true');
    act(() => {
      setOnLine(true);
      window.dispatchEvent(new Event('online'));
    });
    expect(shown()).toBe('online|false');
  });

  it.each<[ConnectionState, string]>([
    ['offline', 'offline|true'],
    ['server-unreachable', 'server-unreachable|true'],
    ['online', 'online|false'],
  ])('a forced %s state wins over the browser', (forced, expected) => {
    setOnLine(forced !== 'online'); // always the opposite of what is forced
    render(<OfflineModeProvider forced={forced}><Probe /></OfflineModeProvider>);
    expect(shown()).toBe(expected);
  });

  it('keeps a forced state when the browser events say otherwise', () => {
    render(<OfflineModeProvider forced="server-unreachable"><Probe /></OfflineModeProvider>);
    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    expect(shown()).toBe('server-unreachable|true');
  });

  // The service worker only shows the shell when the server gave no usable answer, so "online" cannot be right there.
  it('in the offline shell says the server is unreachable while connected, and offline without a connection', () => {
    render(<OfflineModeProvider shell><Probe /></OfflineModeProvider>);
    expect(shown()).toBe('server-unreachable|true');
    act(() => {
      setOnLine(false);
      window.dispatchEvent(new Event('offline'));
    });
    expect(shown()).toBe('offline|true');
    act(() => {
      setOnLine(true);
      window.dispatchEvent(new Event('online'));
    });
    expect(shown()).toBe('server-unreachable|true');
  });

  it('renders as online on the server, whatever the browser later says', () => {
    const html = renderToString(<OfflineModeProvider><Probe /></OfflineModeProvider>);
    expect(html).toContain('online|false');
  });

  it('hydrates an offline device without a mismatch', async () => {
    const { hydrateRoot } = await import('react-dom/client');
    const host = document.createElement('div');
    document.body.appendChild(host);
    host.innerHTML = renderToString(<OfflineModeProvider><Probe /></OfflineModeProvider>);
    setOnLine(false);
    const errors: unknown[] = [];
    await act(async () => {
      hydrateRoot(host, <OfflineModeProvider><Probe /></OfflineModeProvider>, { onRecoverableError: (e) => errors.push(e) });
    });
    expect(errors).toEqual([]);
    expect(host.textContent).toBe('offline|true');
    host.remove();
  });
});
