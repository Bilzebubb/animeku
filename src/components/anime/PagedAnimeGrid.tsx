import { useEffect } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import AnimeCard from "./AnimeCard";
import ErrorState from "../common/ErrorState";
import type { PagedResult } from "../../services/api/endpoints";
import type { AnimeSummary } from "../../types/anime";

const gridClass = "mt-6 grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4";
const pageButtonClass =
  "flex items-center gap-1 rounded-lg bg-zinc-800 px-3 py-1.5 text-sm enabled:hover:bg-zinc-700 disabled:opacity-40";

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

// Kisi anime berhalaman (Discover, Genre): status memuat / error / kosong + paginasi.
export default function PagedAnimeGrid({
  query,
  page,
  onPageChange,
}: {
  query: UseQueryResult<PagedResult<AnimeSummary>>;
  page: number;
  onPageChange: (page: number) => void;
}) {
  const { data, isPending, isError, error, refetch, isFetching } = query;

  useEffect(() => {
    document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  if (isPending) return <GridSkeleton />;
  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;
  if (data.items.length === 0)
    return <p className="mt-6 text-zinc-400">Tidak ada anime yang ditemukan.</p>;

  return (
    <>
      <div className={gridClass} aria-busy={isFetching}>
        {data.items.map((anime) => (
          <AnimeCard key={anime.id} anime={anime} />
        ))}
      </div>

      {data.pagination && (
        <nav aria-label="Paginasi" className="mt-8 flex items-center justify-center gap-4">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={!data.pagination.hasPrevPage}
            className={pageButtonClass}
          >
            <ChevronLeft size={16} aria-hidden="true" /> Sebelumnya
          </button>
          <span className="text-sm text-zinc-400">
            Halaman {data.pagination.currentPage} dari {data.pagination.totalPages}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={!data.pagination.hasNextPage}
            className={pageButtonClass}
          >
            Berikutnya <ChevronRight size={16} aria-hidden="true" />
          </button>
        </nav>
      )}
    </>
  );
}
