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

export type PlayOutcome = "started" | "denied" | "unreachable" | "blocked" | "superseded";

/** How long an answer stays good enough to play at once after the browser blocked the start. */
const BLOCKED_RETRY_MS = 10_000;

export interface TakePlayback {
  start(): Promise<PlayOutcome>;
  pause(): void;
  seek(seconds: number): Promise<void>;
}

export function createTakePlayback(take: PlayableTake, element: TakeElement, deps: TakePlaybackDeps): TakePlayback {
  /** Counts presses: an answer that arrives after a pause or a newer press is dropped. */
  let press = 0;
  /** Until when a blocked start may be repeated without asking again. */
  let retryUntil = 0;

  const play = async (): Promise<PlayOutcome> => {
    try {
      await element.play();
    } catch (error) {
      if ((error as { name?: string })?.name !== "NotAllowedError") return "superseded";
      retryUntil = deps.now() + BLOCKED_RETRY_MS;
      return "blocked";
    }
    retryUntil = 0;
    return "started";
  };

  /** The element holds audio it can play without asking the server for anything. */
  const hasAudio = () => !!element.src && !element.error && (element.readyState >= 2 || element.buffered.length > 0);

  /** When the link the element uses stops working. */
  let expiresAt = 0;
  const load = (url: string, until: number) => {
    element.src = url;
    expiresAt = until;
  };

  return {
    async start() {
      const mine = ++press;
      if (element.src && deps.now() < retryUntil) return play();
      // One's own take starts inside the tap, as before: no check and no wait.
      if (take.isOwner) {
        if (!element.src && take.url && deps.now() < (take.expiresAt ?? 0)) load(take.url, take.expiresAt!);
        if (element.src && !element.error && deps.now() < expiresAt) return play();
      }
      // Offline playback of what is already loaded stays as it was (nothing can be asked).
      if (!deps.isOnline() && hasAudio()) return play();
      // iOS Safari lets audio start later only on an element that was touched inside a tap.
      if (!element.src) element.load();
      const answer = await deps.requestLink(take.path, take.isOwner);
      if (mine !== press) return "superseded";
      if (answer.status === "denied") {
        element.pause();
        deps.onDenied();
        return "denied";
      }
      if (answer.status === "unreachable") {
        if (hasAudio()) return play();
        deps.onUnreachable();
        return "unreachable";
      }
      if (!element.src) load(answer.url, answer.expiresAt);
      return play();
    },
    pause() {
      press += 1;
      retryUntil = 0;
      element.pause();
    },
    async seek(seconds) {
      element.currentTime = seconds;
    },
  };
}
