import { useSearchParams } from "react-router";
import { Search } from "lucide-react";
import AnimeCard from "../components/anime/AnimeCard";
import ErrorState from "../components/common/ErrorState";
import { useSearch } from "../features/anime/useSearch";

const gridClass = "mt-6 grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4";

export default function SearchPage() {
  // Kata kunci disimpan di URL supaya hasil tetap ada saat kembali dari halaman detail.
  const [params, setParams] = useSearchParams();
  const query = params.get("q")?.trim() ?? "";
  const { data, isFetching, isError, error, refetch } = useSearch(query);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Search Anime</h1>

      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          const value = new FormData(event.currentTarget).get("q")?.toString().trim() ?? "";
          setParams(value ? { q: value } : {});
        }}
        className="mt-4 flex max-w-xl gap-2"
      >
        <label htmlFor="search-input" className="sr-only">
          Judul anime
        </label>
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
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
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
        >
          Cari
        </button>
      </form>

      {query && isFetching && !data && (
        <div className={gridClass} aria-hidden="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="aspect-3/4 animate-pulse rounded-xl bg-zinc-800" />
          ))}
        </div>
      )}
      {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}

      {data && (
        <>
          <p className="mt-6 text-sm text-zinc-400" role="status">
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
