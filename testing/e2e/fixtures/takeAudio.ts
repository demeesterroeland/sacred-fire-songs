import { type Page } from '@playwright/test';

/**
 * A take plays through `new Audio()`, which is not in the DOM (components/song/AudioProvider.tsx). Collect those
 * elements, so that a test can read what really plays. Call before the first `goto`.
 */
export async function trackTakeAudio(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __takes: HTMLAudioElement[]; __takeEvents: string[] };
    w.__takes = [];
    w.__takeEvents = [];
    window.Audio = new Proxy(window.Audio, {
      construct(target, args) {
        const element = Reflect.construct(target, args) as HTMLAudioElement;
        w.__takes.push(element);
        for (const type of ['pause', 'seeking', 'emptied']) {
          element.addEventListener(type, () => w.__takeEvents.push(type));
        }
        return element;
      },
    });
  });
}

/** The elements that were given a take to play (the recorder also makes one to read a file's length). */
export function playingTakes(page: Page) {
  return page.evaluate(() => {
    const w = window as unknown as { __takes: HTMLAudioElement[] };
    return w.__takes
      .filter((a) => !a.paused)
      .map((a) => ({ position: a.currentTime, at: performance.now(), index: w.__takes.indexOf(a) }));
  });
}

/** Forget the pause, seek and reload events so far. */
export function clearTakeEvents(page: Page) {
  return page.evaluate(() => {
    (window as unknown as { __takeEvents: string[] }).__takeEvents.length = 0;
  });
}

export function takeEvents(page: Page): Promise<string[]> {
  return page.evaluate(() => (window as unknown as { __takeEvents: string[] }).__takeEvents);
}

/** A silent mono 8-bit WAV: long enough that it is still playing after a few steps of a test. */
export function silentWav(seconds: number): Buffer {
  const rate = 8000;
  const samples = rate * seconds;
  const wav = Buffer.alloc(44 + samples, 128);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + samples, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(1, 22); // mono
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(samples, 40);
  return wav;
}
