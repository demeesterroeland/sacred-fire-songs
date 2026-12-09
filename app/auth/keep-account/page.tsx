import type { Metadata } from 'next';
import KeepAccount from '@/components/auth/KeepAccount';

// The address holds the proof that lets somebody keep the account: never pass it on to another site.
export const metadata: Metadata = { referrer: 'no-referrer', robots: { index: false } };

/** Behind the button in the e-mail about the deletion of an account (Story 3.6.14, #912). */
export default async function KeepAccountPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { account, token } = await props.searchParams;
  return <KeepAccount account={account} token={token} />;
}
