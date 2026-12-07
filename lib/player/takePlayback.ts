// Story 4.6.11 (#849): playback of one take. Somebody else's take is checked at every play
// press; the audio element and the link request are injected so this runs without a browser.
import type { RecordingLink } from "./recordingAccess";

export interface PlayableTake {
  id: string;
  isOwner: boolean;
  /** Storage path of the file. */
  path: string;
  /** The link made when the list loaded, and when it expires. */
  url?: string;
  expiresAt?: number;
}

/** The parts of HTMLAudioElement that playback uses. */
export interface TakeElement {
  src: string;
  currentTime: number;
  readonly paused: boolean;
  readonly ended: boolean;
  readonly readyState: number;
  readonly error: { code: number } | null;
  readonly buffered: { length: number; start(i: number): number; end(i: number): number };
  load(): void;
  play(): Promise<void>;
  pause(): void;
  addEventListener(type: "loadedmetadata", listener: () => void, options?: { once: boolean }): void;
}

export interface TakePlaybackDeps {
  requestLink(path: string, isOwner: boolean): Promise<RecordingLink>;
  isOnline(): boolean;
  now(): number;
  /** Storage refused: the viewer may no longer play this take. */
  onDenied(): void;
  /** The take could not be loaded; says nothing about access. */
  onUnreachable(): void;
}

export type PlayOutcome = "started" | "denied" | "unreachable";

export interface TakePlayback {
  start(): Promise<PlayOutcome>;
  pause(): void;
  seek(seconds: number): Promise<void>;
}

export function createTakePlayback(take: PlayableTake, element: TakeElement, deps: TakePlaybackDeps): TakePlayback {
  const play = async (): Promise<PlayOutcome> => {
    await element.play();
    return "started";
  };

  return {
    async start() {
      const answer = await deps.requestLink(take.path, take.isOwner);
      if (answer.status === "denied") {
        element.pause();
        deps.onDenied();
        return "denied";
      }
      if (answer.status === "unreachable") {
        deps.onUnreachable();
        return "unreachable";
      }
      if (!element.src) element.src = answer.url;
      return play();
    },
    pause() {
      element.pause();
    },
    async seek(seconds) {
      element.currentTime = seconds;
    },
  };
}
