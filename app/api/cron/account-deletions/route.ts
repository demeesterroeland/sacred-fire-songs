import { createAdminClient } from '@/lib/supabase/admin';
import { runDueAccountDeletions } from '@/lib/admin/accountDeletion';
import { isSchedulerRequest, accountDeletionEnabled } from '@/lib/admin/scheduler';
import { removeUserFiles } from '@/lib/admin/userFiles';

/**
 * Story 3.6.14 (#912): deletes the accounts whose 14 days have passed. A scheduler calls it once a day with
 * `Authorization: Bearer <CRON_SECRET>` (README, "Deleting accounts"). Calling it more often is harmless.
 */
export async function POST(request: Request) {
  const answer = (body: object, status: number) =>
    Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

  const admin = accountDeletionEnabled() ? createAdminClient() : null;
  if (!admin) return answer({ error: 'not_configured' }, 503);
  if (!isSchedulerRequest(request.headers.get('authorization'))) return answer({ error: 'unauthorized' }, 401);

  try {
    const result = await runDueAccountDeletions(admin, (userId) => removeUserFiles(admin.storage, userId));
    return answer(result, result.failed > 0 ? 500 : 200);
  } catch (error) {
    console.error('[accountDeletion] the daily run failed', error);
    return answer({ error: 'failed' }, 500);
  }
}
