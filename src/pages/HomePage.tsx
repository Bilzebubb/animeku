import type { ReactNode } from "react";
import { Link } from "react-router";
import { ChevronRight, ImageOff, Play } from "lucide-react";
import AnimeCard from "../components/anime/AnimeCard";
import ErrorState from "../components/common/ErrorState";
import ProgressBar from "../components/common/ProgressBar";
import { useHome } from "../features/anime/useHome";
import { useLibrary } from "../features/library/store";
import type { AnimeSummary } from "../types/anime";

const gridClass = "mt-4 grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4";

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function AnimeGrid({ items }: { items: AnimeSummary[] }) {
  return (
    <div className={gridClass}>
      {items.map((anime) => (
        <AnimeCard key={anime.id} anime={anime} />
      ))}
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className={gridClass} aria-hidden="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="aspect-3/4 animate-pulse rounded-xl bg-zinc-800" />
      ))}
    </div>
  );
}

export default function HomePage() {
  const { history, progress } = useLibrary();
  const { data, isPending, isError, error, refetch } = useHome();
  const continueWatching = history.slice(0, 6);

  return (
    <div className="space-y-10">
      <h1 className="sr-only">Beranda</h1>

      {continueWatching.length > 0 && (
        <Section
          title="Lanjutkan Menonton"
          action={
            <Link to="/history" className="text-sm text-zinc-400 hover:text-zinc-100">
              Riwayat
            </Link>
          }
        >
          <div className={gridClass}>
            {continueWatching.map((entry) => (
              <Link
                key={entry.animeId}
                to={`/watch/${entry.episodeId}`}
                className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
              >
                <div className="relative flex aspect-3/4 items-center justify-center overflow-hidden rounded-xl bg-zinc-800 text-zinc-500">
                  {entry.posterUrl ? (
                    <img
                      src={entry.posterUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <ImageOff size={32} aria-hidden="true" />
                  )}
                  <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1.5 rounded-lg bg-violet-600/95 py-1.5 text-xs font-medium text-white">
                    <Play size={12} aria-hidden="true" /> Lanjut {entry.episodeTitle}
                  </span>
                </div>
                {progress[entry.episodeId] && (
                  <ProgressBar progress={progress[entry.episodeId]} className="mt-2" />
                )}
                <h3 className="mt-2 line-clamp-2 text-sm font-medium text-zinc-100 group-hover:text-violet-300">
                  {entry.animeTitle}
                </h3>
              </Link>
            ))}
          </div>
        </Section>
      )}

      <Section
        title="Sedang Tayang"
        action={
          <Link
            to="/discover"
            className="inline-flex items-center text-sm text-zinc-400 hover:text-zinc-100"
          >
            Lihat semua <ChevronRight size={16} aria-hidden="true" />
          </Link>
        }
      >
        {isPending && <GridSkeleton />}
        {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}
        {data && <AnimeGrid items={data.ongoing} />}
      </Section>

      {data && data.completed.length > 0 && (
        <Section title="Baru Selesai">
          <AnimeGrid items={data.completed} />
        </Section>
      )}
    </div>
  );
}
