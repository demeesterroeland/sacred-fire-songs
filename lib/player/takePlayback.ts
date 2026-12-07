// Story 4.6.11 (#849): playback of one take. Somebody else's take is checked at every play
// press, and a link that expired is renewed at the same position. The audio element and the
// link request are injected so this runs without a browser.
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
  removeAttribute(name: "src"): void;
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
/** A link this close to its end is not worth starting with. */
const EXPIRY_MARGIN_MS = 5_000;

export interface TakePlayback {
  /** The play button. */
  start(): Promise<PlayOutcome>;
  pause(): void;
  /** Pause and go back to the beginning. */
  stop(): void;
  seek(seconds: number): Promise<void>;
  /** The element reported an error, or is waiting for data. */
  recover(): Promise<void>;
}

export function createTakePlayback(take: PlayableTake, element: TakeElement, deps: TakePlaybackDeps): TakePlayback {
  /** Counts presses: an answer that arrives after a pause or a newer press is dropped. */
  let press = 0;
  /** The singer wants to hear it: a renewed link continues playing. */
  let wanted = false;
  /** Until when a blocked start may be repeated without asking again. */
  let retryUntil = 0;
  /** When the link the element uses stops working. */
  let expiresAt = 0;
  /** Position to restore once a new link has loaded. */
  let target: number | null = null;
  /** A new link is loading; the position is applied when its metadata arrives. */
  let restoring = false;
  let renewal: Promise<void> | null = null;
  /** Where the last automatic renewal happened, so one broken spot is not retried forever. */
  let recoveredAt: number | null = null;

  const expired = () => deps.now() >= expiresAt - EXPIRY_MARGIN_MS;

  /** The element holds audio it can play without asking the server for anything. */
  const hasAudio = () => !!element.src && !element.error && (element.readyState >= 2 || element.buffered.length > 0);

  const isBuffered = (seconds: number) => {
    for (let i = 0; i < element.buffered.length; i += 1) {
      if (seconds >= element.buffered.start(i) && seconds <= element.buffered.end(i)) return true;
    }
    return false;
  };

  const restore = () => {
    restoring = false;
    if (target === null) return;
    element.currentTime = target;
    target = null;
  };

  /** Points the element at a new link, keeping the position. */
  const load = (url: string, until: number) => {
    const at = target ?? (element.ended ? 0 : element.currentTime);
    element.src = url;
    expiresAt = until;
    restoring = at > 0;
    if (at > 0) {
      target = at;
      element.addEventListener("loadedmetadata", restore, { once: true });
    }
  };

  const play = async (): Promise<PlayOutcome> => {
    // A position left over from a renewal that failed no longer applies.
    if (!restoring) target = null;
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

  const refuse = () => {
    wanted = false;
    element.pause();
    // Nothing stays loaded that a lock-screen or headset button could resume.
    element.removeAttribute("src");
    element.load();
    deps.onDenied();
  };

  /** A new link for audio that is loaded already, after a jump or a failure. */
  const renew = async () => {
    const mine = press;
    // The system can pause without the app knowing (a phone call): then it stays paused.
    const wasPlaying = wanted && !element.paused && !element.ended;
    const answer = await deps.requestLink(take.path, take.isOwner);
    if (mine !== press) return;
    if (answer.status === "denied") return refuse();
    if (answer.status === "unreachable") {
      element.pause();
      deps.onUnreachable();
      return;
    }
    load(answer.url, answer.expiresAt);
    if (wasPlaying) await play();
  };

  const renewOnce = () => {
    renewal ??= renew().finally(() => {
      renewal = null;
    });
    return renewal;
  };

  return {
    async start() {
      const mine = ++press;
      wanted = true;
      recoveredAt = null;
      if (element.src && deps.now() < retryUntil) return play();
      // One's own take starts inside the tap, as before: no check and no wait.
      if (take.isOwner) {
        if (!element.src && take.url && deps.now() < (take.expiresAt ?? 0)) load(take.url, take.expiresAt!);
        if (element.src && !element.error && !expired()) return play();
      }
      // Offline playback of what is already loaded stays as it was (nothing can be asked).
      if (!deps.isOnline() && hasAudio()) return play();
      // iOS Safari lets audio start later only on an element that was touched inside a tap.
      if (!element.src) element.load();
      const answer = await deps.requestLink(take.path, take.isOwner);
      if (mine !== press) return "superseded";
      if (answer.status === "denied") {
        refuse();
        return "denied";
      }
      if (answer.status === "unreachable") {
        if (hasAudio()) return play();
        wanted = false;
        deps.onUnreachable();
        return "unreachable";
      }
      if (!element.src || element.error || expired()) load(answer.url, answer.expiresAt);
      return play();
    },

    pause() {
      press += 1;
      wanted = false;
      retryUntil = 0;
      element.pause();
    },

    stop() {
      this.pause();
      target = null;
      restoring = false;
      if (element.src) element.currentTime = 0;
    },

    async recover() {
      // Code 3 is a decode error: a new link cannot help. Without an error, only an expired link can.
      const code = element.error?.code;
      if (!element.src || code === 3 || (!code && !expired())) return;
      const at = target ?? element.currentTime;
      if (recoveredAt !== null && Math.abs(at - recoveredAt) < 1) return;
      recoveredAt = at;
      return renewOnce();
    },

    async seek(seconds) {
      // A new link is on its way: only remember where to continue.
      if (renewal || restoring || !element.src) {
        target = seconds;
        return renewal ?? undefined;
      }
      if (!element.error && (!expired() || isBuffered(seconds))) {
        target = null;
        element.currentTime = seconds;
        return;
      }
      target = seconds;
      return renewOnce();
    },
  };
}
