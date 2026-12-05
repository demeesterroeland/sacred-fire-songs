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
  /** Scenario state for docs/testing/admin-users.feature (see admin-users.steps.ts). */
  public admin?: AdminBddState;
  /** Scenario state for docs/testing/admin-user-roles.feature (see admin-user-roles.steps.ts). */
  public adminRoles?: AdminRolesBddState;
  /** Scenario state for docs/testing/gitflow-cicd.feature (see gitflow-cicd.steps.ts). */
  public ci?: CiBddState;
  /** Scenario state for docs/testing/recording-sharing.feature. */
  public recordingSharing?: RecordingSharingBddState;
  /** Scenario state for docs/testing/access-policies.feature (see access-policies.steps.ts). */
  public access?: AccessBddState;
  /** Scenario state for docs/testing/songbook-data-model.feature (see songbook-data-model.steps.ts). */
  public songbook?: SongbookBddState;
  /** Scenario state for docs/testing/ux-v3-protect-app-edits.feature (see ux-v3-protect-app-edits.steps.ts). */
  public protectEdits?: ProtectEditsBddState;

  constructor(options: IWorldOptions) {
    super(options);
  }
}

setWorldConstructor(SongBddWorld);
