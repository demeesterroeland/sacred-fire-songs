// @vitest-environment jsdom
/** Every build registers its own service worker, so a deploy stores its own offline shell (Story 4.3.5, #361). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import ServiceWorkerRegistrar from '@/components/providers/ServiceWorkerRegistrar';

const register = vi.fn(async () => undefined);
Object.defineProperty(navigator, 'serviceWorker', { value: { register }, configurable: true });

afterEach(() => {
  cleanup();
  register.mockClear();
});

describe('<ServiceWorkerRegistrar />', () => {
  it('registers the worker with the build id', () => {
    render(<ServiceWorkerRegistrar buildId="a_B-1" />);
    expect(register).toHaveBeenCalledExactlyOnceWith('/sw.js?build=a_B-1', { scope: '/' });
  });

  it('registers it without one in development', () => {
    render(<ServiceWorkerRegistrar buildId={null} />);
    expect(register).toHaveBeenCalledExactlyOnceWith('/sw.js', { scope: '/' });
  });
});
