'use client';

import { AppLink as Link } from '@/components/ui/app-link';
import SongCard from '@/components/home/SongCard';
import type { Song } from '@/lib/songUtils';
import { RECENTLY_ADDED_PHONE_LIMIT } from '@/lib/songs/queries';

/**
 * A short list of songs on Home with a link to all of them. Hidden when there is nothing to show.
 * Story 6.1.36 (#488): the grid of /songs and the category grid (two columns from md, filled row
 * by row); one column with the first RECENTLY_ADDED_PHONE_LIMIT rows below md.
 */
export function HomeSongs({ name, heading, allHref, allLabel, songs }: {
  /** The test id, also the start of the heading's id. */
  name: string;
  heading: string;
  allHref: string;
  allLabel: string;
  songs: Song[];
}) {
  if (songs.length === 0) return null;
  return (
    <section aria-labelledby={`${name}-heading`} data-testid={name}>
      <div className="mb-1 flex min-h-tap items-center justify-between">
        <h2 id={`${name}-heading`} className="text-meta font-semibold text-fg-muted">
          {heading}
        </h2>
        <Link
          href={allHref}
          className="-me-2 inline-flex min-h-tap items-center px-2 text-meta font-medium text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {allLabel}
        </Link>
      </div>
      <div className="grid grid-cols-1 border-t border-line md:grid-cols-2 md:gap-x-6">
        {songs.map((song, i) => (
          <div key={song.id} className={i >= RECENTLY_ADDED_PHONE_LIMIT ? 'hidden md:block' : undefined}>
            <SongCard
              id={song.id}
              title={song.title}
              author={song.author}
              songKey={song.songKey}
              isPublic={song.isPublic}
              isFavorite={song.isFavorite}
              categories={song.categories}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
