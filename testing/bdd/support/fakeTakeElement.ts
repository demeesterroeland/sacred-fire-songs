// Test double of the parts of HTMLAudioElement that take playback uses (Story 4.6.11, #849).
// Used by the Cucumber steps and by Vitest.
import type { TakeElement } from '../../../lib/player/takePlayback';

export class FakeTakeElement implements TakeElement {
  /** Every call and src change, in order. */
  log: string[] = [];
  private source = '';
  currentTime = 0;
  paused = true;
  ended = false;
  readyState = 0;
  error: { code: number } | null = null;
  ranges: Array<[number, number]> = [];
  /** Set to make the next play() fail like a browser autoplay block. */
  blockPlay = false;
  private onMetadata: Array<() => void> = [];

  get src() {
    return this.source;
  }
  set src(url: string) {
    this.source = url;
    this.log.push(`src ${url}`);
    this.currentTime = 0;
    this.readyState = 0;
    this.error = null;
    this.ranges = [];
    this.paused = true;
  }
  get buffered() {
    const ranges = this.ranges;
    return { length: ranges.length, start: (i: number) => ranges[i][0], end: (i: number) => ranges[i][1] };
  }
  load() {
    this.log.push('load');
  }
  removeAttribute(_name: 'src') {
    this.log.push('unload');
    this.source = '';
    this.currentTime = 0;
    this.readyState = 0;
    this.error = null;
    this.ranges = [];
  }
  play() {
    this.log.push('play');
    if (this.blockPlay) {
      this.blockPlay = false;
      return Promise.reject(Object.assign(new Error('blocked'), { name: 'NotAllowedError' }));
    }
    this.paused = false;
    return Promise.resolve();
  }
  pause() {
    this.log.push('pause');
    this.paused = true;
  }
  addEventListener(_type: 'loadedmetadata', listener: () => void) {
    this.onMetadata.push(listener);
  }
  /** The browser got the file: metadata arrives and `seconds` are buffered from the start. */
  loaded(seconds = 60) {
    this.readyState = 4;
    this.ranges = [[0, seconds]];
    this.onMetadata.splice(0).forEach((fn) => fn());
  }
}
