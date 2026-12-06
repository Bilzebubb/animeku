import { useState } from "react";
import GenreLinks from "../components/anime/GenreLinks";
import PagedAnimeGrid from "../components/anime/PagedAnimeGrid";
import { useGenres } from "../features/anime/useGenres";
import { useOngoingAnime } from "../features/anime/useOngoingAnime";

export default function DiscoverPage() {
  const [page, setPage] = useState(1);
  const ongoing = useOngoingAnime(page);
  const { data: genres } = useGenres();

  return (
    <div>
      <h1 className="text-2xl font-semibold">Discover Anime</h1>
      {genres && (
        <section className="mt-4" aria-labelledby="genre-heading">
          <h2 id="genre-heading" className="text-sm font-semibold text-zinc-300">
            Genre
          </h2>
          <div className="mt-2">
            <GenreLinks genres={genres} />
          </div>
        </section>
      )}
      <h2 className="mt-8 text-lg font-semibold">Sedang Tayang</h2>
      <PagedAnimeGrid query={ongoing} page={page} onPageChange={setPage} />
    </div>
  );
}
