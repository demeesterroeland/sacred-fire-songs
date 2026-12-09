import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Audio files that no recording uses any more (Story 7.1.14, #753), for example after a song was deleted. Server only.
 * The database decides which files those are (`fn_check_recording_files`); this run reports them, and removes them
 * only when the operator set a limit.
 */

export type CleanupClient = Pick<SupabaseClient, 'rpc' | 'storage'>;

export interface CleanupResult {
  /** Files without a recording, before this run removed any. */
  leftoverFiles: number;
  leftoverBytes: number;
  /** Recordings whose audio is missing. Only counted: the recording may still matter to its owner. */
  recordingsWithoutFile: number;
  removed: number;
  /** More files than the limit: nothing was removed, an operator has to look first. */
  overLimit: boolean;
}

interface Check {
  files: string[];
  file_count: number;
  bytes: number;
  recordings_without_file: number;
}

/** The storage service takes at most this many files in one request. */
const BATCH = 1000;
/** Highest `RECORDING_CLEANUP_MAX`: a larger backlog needs a look by hand first. */
const MAX_FILES = 100_000;

/** `RECORDING_CLEANUP_MAX`: how many files one run may remove. 0 (report only) when it is not a whole number. */
export function cleanupLimit(env: Record<string, string | undefined> = process.env): number {
  const value = env.RECORDING_CLEANUP_MAX?.trim() ?? '';
  return /^\d+$/.test(value) ? Math.min(Number(value), MAX_FILES) : 0;
}

/** Files per log line: 100 paths stay below the 16 KiB at which a log driver splits a line. */
const LOG_LINE = 100;

/** One line per group: a log collector may keep only the first line of a multi-line entry. */
function logRemoved(names: string[]) {
  for (let start = 0; start < names.length; start += LOG_LINE) {
    const group = names.slice(start, start + LOG_LINE);
    console.info(`[recordingCleanup] removed ${group.length} ${group.length === 1 ? 'file' : 'files'}: ${JSON.stringify(group)}`);
  }
}

/**
 * Removes all leftover files, or none when there are more than `maxFiles`. A sudden large number usually means that
 * the database is wrong and not the files, for example after an older backup was put back.
 */
export async function runRecordingCleanup(admin: CleanupClient, maxFiles: number): Promise<CleanupResult> {
  const { data, error } = await admin.rpc('fn_check_recording_files', { p_limit: maxFiles });
  if (error) throw new Error(`Checking the recording files failed: ${error.message}`);
  const check = data as Check;
  const overLimit = maxFiles > 0 && check.file_count > maxFiles;

  let removed = 0;
  if (maxFiles > 0 && !overLimit) {
    for (let start = 0; start < check.files.length; start += BATCH) {
      const part = check.files.slice(start, start + BATCH);
      const { data: gone, error: removeError } = await admin.storage.from('rehearsals').remove(part);
      if (removeError) throw new Error(`Removing the recording files failed: ${removeError.message}`);
      logRemoved(gone.map((file) => file.name));
      removed += gone.length;
    }
  }

  return {
    leftoverFiles: check.file_count,
    leftoverBytes: check.bytes,
    recordingsWithoutFile: check.recordings_without_file,
    removed,
    overLimit,
  };
}
