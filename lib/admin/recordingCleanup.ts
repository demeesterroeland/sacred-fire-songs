import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Audio files that no recording uses any more (Story 7.1.14, #753), for example after a song was deleted. Server only.
 * The database decides which files those are (`fn_check_recording_files`); this run reports them.
 */

export type CleanupClient = Pick<SupabaseClient, 'rpc' | 'storage'>;

export interface CleanupResult {
  /** Files without a recording, before this run removed any. */
  leftoverFiles: number;
  leftoverBytes: number;
  /** Recordings whose audio is missing. Only counted: the recording may still matter to its owner. */
  recordingsWithoutFile: number;
  removed: number;
  overLimit: boolean;
}

interface Check {
  files: string[];
  file_count: number;
  bytes: number;
  recordings_without_file: number;
}

export function cleanupLimit(env: Record<string, string | undefined> = process.env): number {
  void env;
  return 0;
}

export async function runRecordingCleanup(admin: CleanupClient, maxFiles: number): Promise<CleanupResult> {
  const { data, error } = await admin.rpc('fn_check_recording_files', { p_limit: maxFiles });
  if (error) throw new Error(`Checking the recording files failed: ${error.message}`);
  const check = data as Check;
  return {
    leftoverFiles: check.file_count,
    leftoverBytes: check.bytes,
    recordingsWithoutFile: check.recordings_without_file,
    removed: 0,
    overLimit: false,
  };
}
