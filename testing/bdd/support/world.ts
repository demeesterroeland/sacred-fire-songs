import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import type { ChordProSection } from '@/lib/chordUtils';
import type { ParsedChordPro } from '@/lib/chordProParsing';
import type { AdminBddState } from '../steps/admin-users.steps';
import type { AdminRolesBddState } from '../steps/admin-user-roles.steps';
import type { CiBddState } from '../steps/gitflow-cicd.steps';
import type { RecordingSharingBddState } from '../steps/recording-sharing.steps';
import type { AccessBddState } from '../steps/access-policies.steps';
import type { SongbookBddState } from '../steps/songbook-data-model.steps';
import type { ProtectEditsBddState } from '../steps/ux-v3-protect-app-edits.steps';

export class SongBddWorld extends World {
  public rawContent = '';
  public convertedContent = '';
  public parsedMetadata?: ParsedChordPro;
  public displaySections: ChordProSection[] = [];
  /** Scenario state for testing/bdd/features/admin/admin-users.feature (see admin-users.steps.ts). */
  public admin?: AdminBddState;
  /** Scenario state for testing/bdd/features/admin/admin-user-roles.feature (see admin-user-roles.steps.ts). */
  public adminRoles?: AdminRolesBddState;
  /** Scenario state for testing/bdd/features/cicd/gitflow-cicd.feature (see gitflow-cicd.steps.ts). */
  public ci?: CiBddState;
  /** Scenario state for testing/bdd/features/recording/recording-sharing.feature. */
  public recordingSharing?: RecordingSharingBddState;
  /** Scenario state for testing/bdd/features/admin/access-policies.feature (see access-policies.steps.ts). */
  public access?: AccessBddState;
  /** Scenario state for testing/bdd/features/songs/songbook-data-model.feature (see songbook-data-model.steps.ts). */
  public songbook?: SongbookBddState;
  /** Scenario state for testing/bdd/features/reader/protect-app-edits.feature (see ux-v3-protect-app-edits.steps.ts). */
  public protectEdits?: ProtectEditsBddState;

  constructor(options: IWorldOptions) {
    super(options);
  }
}

setWorldConstructor(SongBddWorld);
