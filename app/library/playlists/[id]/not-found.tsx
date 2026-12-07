import NotFound from '@/components/common/feedback/NotFound';

/** Missing and private playlists share this copy, so the page never reveals that a private one exists. */
export default function PlaylistNotFound() {
  return <NotFound icon="music" titleKey="playlists.notFound.title" descriptionKey="playlists.notFound.description" />;
}
