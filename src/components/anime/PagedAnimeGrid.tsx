import { Fragment, useEffect, useRef, type ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import ErrorState from "../common/ErrorState";
import EmptyState from "../common/EmptyState";
import type { PagedResult } from "../../services/api/endpoints";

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

interface GridProps<T> {
  query: UseQueryResult<PagedResult<T>>;
  page: number;
  onPageChange: (page: number) => void;
  // Kartu per item (anime: AnimeCard, manga: MangaCard).
  renderItem: (item: T) => ReactNode;
  emptyTitle?: string;
}

// Kisi poster berhalaman (Beranda, Genre, Manga): status memuat / error / kosong + paginasi.
export default function PagedAnimeGrid<T extends { id: string }>(props: GridProps<T>) {
  // Ganti halaman → gulir ke awal kisi ini (bukan ke atas <main>: di Beranda kisi ada di bawah bagian lain).
  const top = useRef<HTMLDivElement>(null);
  const shownPage = useRef(props.page);
  useEffect(() => {
    if (shownPage.current === props.page) return;
    shownPage.current = props.page;
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [props.page]);
  return (
    <div ref={top} className="scroll-mt-6">
      <GridBody {...props} />
    </div>
  );
}

function GridBody<T extends { id: string }>({
  query,
  page,
  onPageChange,
  renderItem,
  emptyTitle = "Tidak ada anime yang ditemukan.",
}: GridProps<T>) {
  const { data, isPending, isError, error, refetch, isFetching } = query;

  if (isPending) return <GridSkeleton />;
  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;
  if (data.items.length === 0)
    return <EmptyState icon={SearchX} title={emptyTitle} className="mt-6" />;

  return (
    <>
      <div
        className={`poster-grid mt-6 transition-opacity duration-200 ${isFetching ? "opacity-60" : ""}`}
        aria-busy={isFetching}
      >
        {data.items.map((item) => (
          <Fragment key={item.id}>{renderItem(item)}</Fragment>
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
