import { useSearchParams } from "react-router";
import { Search } from "lucide-react";
import AnimeCard from "../components/anime/AnimeCard";
import ErrorState from "../components/common/ErrorState";
import { useSearch } from "../features/anime/useSearch";

const gridClass = "poster-grid mt-6";

export default function SearchPage() {
  // Kata kunci disimpan di URL supaya hasil tetap ada saat kembali dari halaman detail.
  const [params, setParams] = useSearchParams();
  const query = params.get("q")?.trim() ?? "";
  const { data, isFetching, isError, error, refetch } = useSearch(query);

  return (
    <div>
      <h1 className="page-title">Cari anime</h1>

      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          const value = new FormData(event.currentTarget).get("q")?.toString().trim() ?? "";
          setParams(value ? { q: value } : {});
        }}
        className="mt-5 flex max-w-2xl gap-2"
      >
        <label htmlFor="search-input" className="sr-only">
          Judul anime
        </label>
        <div className="relative flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-faint"
            aria-hidden="true"
          />
          <input
            id="search-input"
            name="q"
            type="search"
            defaultValue={query}
            key={query}
            autoFocus
            placeholder="Contoh: One Piece"
            className="h-11 w-full rounded-[10px] border border-line-strong bg-panel pr-3 pl-11 text-[15px] text-ink caret-accent transition-colors placeholder:text-faint hover:border-faint focus:border-accent focus-visible:outline-none"
          />
        </div>
        <button type="submit" className="btn btn-primary h-11 px-5">
          Cari
        </button>
      </form>

      {query && isFetching && !data && (
        <div className={gridClass} aria-hidden="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton aspect-3/4" />
          ))}
        </div>
      )}
      {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}

      {data && (
        <>
          <p className="mt-6 text-sm font-medium text-muted" role="status">
            {data.length === 0
              ? `Tidak ada anime yang cocok dengan "${query}". Coba kata kunci lain atau judul dalam bahasa Jepang.`
              : `${data.length} hasil untuk "${query}"`}
          </p>
          {data.length > 0 && (
            <div className={gridClass} aria-busy={isFetching}>
              {data.map((anime) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
