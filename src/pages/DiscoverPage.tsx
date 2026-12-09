import { useState } from "react";
import GenreLinks from "../components/anime/GenreLinks";
import PagedAnimeGrid from "../components/anime/PagedAnimeGrid";
import { useGenres } from "../features/anime/useGenres";
import { useAnimeList, type AnimeListKind } from "../features/anime/useAnimeList";

const LISTS: { status: AnimeListKind; label: string }[] = [
  { status: "ongoing", label: "Sedang Tayang" },
  { status: "complete", label: "Tamat" },
  { status: "movie", label: "Movie" },
];

export default function DiscoverPage() {
  const [status, setStatus] = useState<AnimeListKind>("ongoing");
  const [page, setPage] = useState(1);
  const list = useAnimeList(status, page);
  const { data: genres } = useGenres();

  return (
    <div>
      <h1 className="page-title">Jelajah</h1>
      {genres && (
        <section className="mt-5" aria-labelledby="genre-heading">
          <h2 id="genre-heading" className="text-sm font-bold text-muted">
            Genre
          </h2>
          <div className="mt-2">
            <GenreLinks genres={genres} className="scroll-row" />
          </div>
        </section>
      )}
      <div className="mt-6 flex gap-2 border-t border-line pt-6 md:mt-8">
        {LISTS.map((item) => (
          <button
            key={item.status}
            onClick={() => {
              setStatus(item.status);
              setPage(1);
            }}
            aria-pressed={item.status === status}
            className="chip"
          >
            {item.label}
          </button>
        ))}
      </div>
      <PagedAnimeGrid query={list} page={page} onPageChange={setPage} />
    </div>
  );
}
