import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import AnimeCard from "../components/anime/AnimeCard";
import { useOngoingAnime } from "../features/anime/useOngoingAnime";

const gridClass =
  "mt-6 grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4";

function GridSkeleton() {
  return (
    <div className={gridClass} aria-hidden="true">
      {Array.from({ length: 12 }).map((_, index) => (
        <div key={index} className="animate-pulse">
          <div className="aspect-3/4 rounded-xl bg-zinc-800" />
          <div className="mt-2 h-4 w-3/4 rounded bg-zinc-800" />
        </div>
      ))}
    </div>
  );
}

export default function DiscoverPage() {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch, isFetching } =
    useOngoingAnime(page);

  useEffect(() => {
    const mainElement = document.querySelector("main");
    if (mainElement) {
      mainElement.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [page]);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Discover Anime</h1>
      <p className="mt-1 text-sm text-zinc-400">Anime yang sedang tayang</p>

      {isPending && <GridSkeleton />}

      {isError && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-900 bg-red-950/40 p-4"
        >
          <p className="text-sm text-red-200">{error.message}</p>
          <button
            onClick={() => refetch()}
            className="mt-3 rounded-lg bg-zinc-800 px-3 py-1.5 text-sm hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            Coba lagi
          </button>
        </div>
      )}

      {data && data.items.length === 0 && (
        <p className="mt-6 text-zinc-400">Tidak ada anime yang ditemukan.</p>
      )}

      {data && data.items.length > 0 && (
        <>
          <div className={gridClass} aria-busy={isFetching}>
            {data.items.map((anime) => (
              <AnimeCard key={anime.id} anime={anime} />
            ))}
          </div>

          {data.pagination && (
            <nav
              aria-label="Paginasi"
              className="mt-8 flex items-center justify-center gap-4"
            >
              <button
                onClick={() => setPage((p) => p - 1)}
                disabled={!data.pagination.hasPrevPage}
                className="flex items-center gap-1 rounded-lg bg-zinc-800 px-3 py-1.5 text-sm enabled:hover:bg-zinc-700 disabled:opacity-40"
              >
                <ChevronLeft size={16} aria-hidden="true" /> Sebelumnya
              </button>
              <span className="text-sm text-zinc-400">
                Halaman {data.pagination.currentPage} dari{" "}
                {data.pagination.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={!data.pagination.hasNextPage}
                className="flex items-center gap-1 rounded-lg bg-zinc-800 px-3 py-1.5 text-sm enabled:hover:bg-zinc-700 disabled:opacity-40"
              >
                Berikutnya <ChevronRight size={16} aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
