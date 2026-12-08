import type { SupabaseClient } from '@supabase/supabase-js';

export type CleanupClient = Pick<SupabaseClient, 'rpc' | 'storage'>;

export interface CleanupResult {
  leftoverFiles: number;
  leftoverBytes: number;
  recordingsWithoutFile: number;
  removed: number;
  overLimit: boolean;
}

export async function runRecordingCleanup(admin: CleanupClient, maxFiles: number): Promise<CleanupResult> {
  void admin;
  void maxFiles;
  return { leftoverFiles: 0, leftoverBytes: 0, recordingsWithoutFile: 0, removed: 0, overLimit: false };
}
