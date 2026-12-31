import { createClient } from '@/lib/supabase/server';
import { getRecentlyViewedLight } from '@/lib/songs/serverQueries';
import GuestGate from '@/components/common/GuestGate';
import { RecentlyViewedSongs } from '@/components/library/RecentlyViewedSongs';

export default async function RecentlyViewedPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return <GuestGate feature="history" next="/library/recently-viewed" />;

    return <RecentlyViewedSongs songs={await getRecentlyViewedLight(user.id, 50)} />;
}
