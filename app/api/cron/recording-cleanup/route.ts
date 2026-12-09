import { createAdminClient } from '@/lib/supabase/admin';
import { cleanupLimit, runRecordingCleanup } from '@/lib/admin/recordingCleanup';
import { isSchedulerRequest, schedulerReady } from '@/lib/admin/scheduler';

/**
 * Story 7.1.14 (#753): finds audio files that no recording uses, and removes them when `RECORDING_CLEANUP_MAX` is set.
 * A scheduler calls it with `Authorization: Bearer <CRON_SECRET>` (README, "Cleaning up recording files").
 */
export async function POST(request: Request) {
  const answer = (body: object, status: number) =>
    Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

  const admin = schedulerReady() ? createAdminClient() : null;
  if (!admin) return answer({ error: 'not_configured' }, 503);
  if (!isSchedulerRequest(request.headers.get('authorization'))) return answer({ error: 'unauthorized' }, 401);

  try {
    const limit = cleanupLimit();
    const result = await runRecordingCleanup(admin, limit);
    const incomplete = limit > 0 && result.removed < result.leftoverFiles;
    return answer(result, incomplete ? 500 : 200);
  } catch (error) {
    console.error('[recordingCleanup] the run failed', error);
    return answer({ error: 'failed' }, 500);
  }
}
