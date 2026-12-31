// @vitest-environment jsdom
// Story 4.3.7 (#363): the recorder is greyed out offline: no recording, no upload (L3).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const dict = DICTIONARIES.en as Record<string, string>;
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    t: (k: string, p?: Record<string, string | number>) =>
      Object.entries(p ?? {}).reduce((s, [n, v]) => s.replace(`{${n}}`, String(v)), dict[k] ?? k),
  }),
}));
vi.mock('sonner', () => ({ toast: { info: vi.fn(), error: vi.fn(), success: vi.fn() } }));
const upload = vi.hoisted(() => vi.fn());
vi.mock('@/lib/actions/rehearsal', () => ({ uploadRehearsalRecording: upload }));
vi.mock('@/lib/recorder/useInputLevel', () => ({
  useInputLevel: () => ({ level: 0, levels: new Array(8).fill(0), silent: false }),
  createAudioContext: vi.fn(),
}));

import AudioRecorder from '@/components/song/AudioRecorder';

const HINT = 'Not available offline';
const getUserMedia = vi.fn();
const mount = (forced: ConnectionState) =>
  render(<OfflineModeProvider forced={forced}><AudioRecorder songVersionId="v1" onRecordingSaved={vi.fn()} /></OfflineModeProvider>);

afterEach(() => {
  cleanup();
  getUserMedia.mockReset();
});

describe('AudioRecorder offline', () => {
  it('starts recording online', () => {
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true });
    mount('online');
    expect((screen.getByRole('button', { name: dict['recorder.btn.start'] }) as HTMLButtonElement).disabled).toBe(false);
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('has a greyed-out record button that asks for no microphone when %s', (forced) => {
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true });
    mount(forced);
    const record = screen.getByRole('button', { name: dict['recorder.btn.start'] }) as HTMLButtonElement;
    expect(record.disabled).toBe(true);
    expect(record.getAttribute('title')).toBe(HINT);
    fireEvent.click(record);
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('has a greyed-out upload area when %s', (forced) => {
    mount(forced);
    fireEvent.click(screen.getByRole('button', { name: dict['recorder.tab.upload'] }));
    const area = screen.getByText(dict['recorder.upload.heading']).closest('button') as HTMLButtonElement;
    expect(area.disabled).toBe(true);
    expect(area.getAttribute('title')).toBe(HINT);
  });
});
