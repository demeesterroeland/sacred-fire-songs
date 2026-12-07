// Story 4.6.11 (#849): who may play a recording is asked at the moment of play.
// Signing a storage link with the viewer's own session is that question: the storage read
// policy answers it (own folder, public take with consent on a public song, or a share).
// A signed link keeps working until it expires, even after the take became private, so
// links for others are short-lived.

/** Lifetime of a link to one's own take. */
export const OWNER_LINK_SECONDS = 3600;
/** Lifetime of a link to somebody else's take: long enough for one song without a renewal. */
export const OTHERS_LINK_SECONDS = 300;

export const linkSeconds = (isOwner: boolean): number => (isOwner ? OWNER_LINK_SECONDS : OTHERS_LINK_SECONDS);

/** A request that takes longer counts as unreachable, so loaded audio can still be played. */
const LINK_TIMEOUT_MS = 6000;

export type RecordingLink =
  | { status: "ok"; url: string; expiresAt: number }
  /** Storage refused: no longer allowed, or the file is gone. */
  | { status: "denied" }
  /** No answer, or a failure that says nothing about access. */
  | { status: "unreachable" };

export type SignLink = (
  path: string,
  seconds: number,
) => PromiseLike<{ data: { signedUrl?: string | null } | null; error: unknown }>;

/**
 * Storage answers a refused and a missing file alike, with its own "Object not found" body.
 * A bare HTTP 404 (a proxy while the app restarts, say) says nothing about access.
 */
function isRefusal(error: unknown): boolean {
  const e = error as { statusCode?: string | number; message?: string } | null;
  return !!e && String(e.statusCode) === "404" && /^object not found$/i.test(e.message ?? "");
}

export async function requestRecordingLink(
  sign: SignLink,
  path: string,
  seconds: number,
  { now = Date.now, timeoutMs = LINK_TIMEOUT_MS }: { now?: () => number; timeoutMs?: number } = {},
): Promise<RecordingLink> {
  const askedAt = now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const answer = await Promise.race([
      sign(path, seconds),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), timeoutMs);
      }),
    ]);
    if (!answer) return { status: "unreachable" };
    if (answer.data?.signedUrl) {
      return { status: "ok", url: answer.data.signedUrl, expiresAt: askedAt + seconds * 1000 };
    }
    return { status: isRefusal(answer.error) ? "denied" : "unreachable" };
  } catch {
    return { status: "unreachable" };
  } finally {
    clearTimeout(timer);
  }
}
