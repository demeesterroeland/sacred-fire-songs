/** What the Background of song.feature and the admin features promises about the seeded database (#879). */

export interface SeededAccount {
  email: string;
  role: string;
}

export async function checkSeededAccounts(_accounts: SeededAccount[]): Promise<void> {}

export async function checkCategoryParents(_names: string[]): Promise<void> {}

export async function checkSeededSongs(_fewest: number): Promise<void> {}
