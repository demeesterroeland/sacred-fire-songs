#!/usr/bin/env node
/**
 * Change classifier for smart CI gating (Chore 12.1.3, #934). Skeleton: not implemented yet.
 */

export function isDocsFile(_file) {
  return false;
}

export function scopeOf(_files) {
  return { docsOnly: false, touchesDb: false, touchesApp: false, touchesWorkflows: false };
}

export function decide({ files }) {
  return { heavy: true, reason: '', scope: scopeOf(files ?? []) };
}
