import { useEffect } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import AnimeCard from "./AnimeCard";
import ErrorState from "../common/ErrorState";
import EmptyState from "../common/EmptyState";
import type { PagedResult } from "../../services/api/endpoints";
import type { AnimeSummary } from "../../types/anime";

export function GridSkeleton({ count = 12, className = "mt-6" }: { count?: number; className?: string }) {
  return (
    <div className={`poster-grid ${className}`} aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index}>
          <div className="skeleton aspect-3/4" />
          <div className="skeleton mt-2.5 h-4 w-3/4 rounded" />
          <div className="skeleton mt-1.5 h-3 w-1/2 rounded" />
        </div>
      ))}
    </div>
  );
}

// Kisi anime berhalaman (Jelajah, Genre): status memuat / error / kosong + paginasi.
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
    return <EmptyState icon={SearchX} title="Tidak ada anime yang ditemukan." className="mt-6" />;

  return (
    <>
      <div
        className={`poster-grid mt-6 transition-opacity duration-200 ${isFetching ? "opacity-60" : ""}`}
        aria-busy={isFetching}
      >
        {data.items.map((anime) => (
          <AnimeCard key={anime.id} anime={anime} />
        ))}
      </div>

      {data.pagination && (
        <nav aria-label="Paginasi" className="mt-10 flex items-center justify-center gap-3">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={!data.pagination.hasPrevPage}
            className="btn btn-secondary"
          >
            <ChevronLeft size={18} aria-hidden="true" /> Sebelumnya
          </button>
          <span className="min-w-28 text-center text-sm font-medium text-muted tabular-nums">
            Halaman {data.pagination.currentPage}
            {data.pagination.totalPages !== null && ` dari ${data.pagination.totalPages}`}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={!data.pagination.hasNextPage}
            className="btn btn-secondary"
          >
            Berikutnya <ChevronRight size={18} aria-hidden="true" />
          </button>
        </nav>
      )}
    </>
  );
}
