import type { ReactNode } from "react";
import { Link } from "react-router";
import { ChevronRight, Play } from "lucide-react";
import AnimeCard, { Poster } from "../components/anime/AnimeCard";
import { GridSkeleton } from "../components/anime/PagedAnimeGrid";
import { RouteLine, episodeLabel, episodeNumberOf } from "../components/anime/Route";
import ErrorState from "../components/common/ErrorState";
import { timeAgo } from "../components/common/timeAgo";
import { useHome } from "../features/anime/useHome";
import { useAnimeDetail } from "../features/anime/useAnimeDetail";
import { animeHref, oploverzSlug, watchHref } from "../services/api/ids";
import { useLibrary, type EpisodeProgress, type HistoryEntry } from "../features/library/store";
import type { AnimeSummary } from "../types/anime";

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
        <h2 className="section-title">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function AnimeGrid({ items }: { items: AnimeSummary[] }) {
  return (
    <div className="poster-grid mt-4">
      {items.map((anime) => (
        <AnimeCard key={anime.id} anime={anime} />
      ))}
    </div>
  );
}

// Sisa waktu episode, dibulatkan ke menit.
function remaining(progress: EpisodeProgress | undefined): string | null {
  if (!progress) return null;
  const minutes = Math.ceil((progress.duration - progress.position) / 60);
  return minutes > 0 ? `sisa ${minutes} menit` : null;
}

// Sudah hampir selesai ditonton (sisa < 90 detik): kartu menawarkan episode berikutnya.
const isFinished = (progress?: EpisodeProgress) => Boolean(progress && progress.duration - progress.position < 90);

function ContinueCard({ entry, progress }: { entry: HistoryEntry; progress?: EpisodeProgress }) {
  const { watchedEpisodeIds } = useLibrary();
  // Detail dari cache yang sama dengan halaman anime; movie (oploverz) tidak punya episode berikutnya.
  const { data: detail } = useAnimeDetail(oploverzSlug(entry.animeId) ? null : entry.animeId);
  const current = episodeNumberOf(entry.episodeTitle);
  const next =
    current !== null ? detail?.episodes.find((e) => episodeNumberOf(e.title) === current + 1) : undefined;
  const nextIsNew = Boolean(next && !watchedEpisodeIds.includes(next.id));
  const goNext = next && isFinished(progress);
  const left = remaining(progress);

  return (
    <article className="panel flex w-[85%] shrink-0 snap-start overflow-hidden sm:w-[420px] lg:w-auto">
      <Link to={animeHref(entry.animeId)} tabIndex={-1} aria-hidden="true" className="w-26 shrink-0 sm:w-28">
        <Poster src={entry.posterUrl} title={entry.animeTitle} className="h-full min-h-40" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-[17px] leading-snug font-bold">
          <Link to={animeHref(entry.animeId)} className="rounded transition-colors hover:text-accent">
            {entry.animeTitle}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">{[entry.episodeTitle, left].filter(Boolean).join(" · ")}</p>
        <RouteLine current={current} progress={progress} hasNext={nextIsNew} className="mt-auto pt-4" />
        <div className="mt-4 flex items-center justify-end gap-3 sm:justify-between">
          {nextIsNew ? (
            <span className="truncate text-[13px] font-semibold text-accent max-sm:hidden">Ep {current! + 1} sudah keluar</span>
          ) : (
            <span className="truncate text-[13px] text-faint max-sm:hidden">Ditonton {timeAgo(entry.watchedAt)}</span>
          )}
          {goNext ? (
            <Link to={watchHref(next.id)} className="btn btn-sm btn-primary">
              <Play size={14} fill="currentColor" aria-hidden="true" /> Tonton Ep {current! + 1}
            </Link>
          ) : (
            <Link to={watchHref(entry.episodeId)} className="btn btn-sm btn-primary">
              <Play size={14} fill="currentColor" aria-hidden="true" /> Lanjut Ep {episodeLabel(entry.episodeTitle)}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export default function HomePage() {
  const { history, progress } = useLibrary();
  const { data, isPending, isError, error, refetch } = useHome();
  const continueWatching = history.slice(0, 6);

  return (
    <div className="space-y-12">
      <h1 className="sr-only">Beranda</h1>

      {continueWatching.length > 0 && (
        <Section
          title="Lanjutkan menonton"
          action={
            <Link to="/history" className="link-quiet">
              Riwayat <ChevronRight size={16} aria-hidden="true" />
            </Link>
          }
        >
          {/* Ponsel: bergulir ke samping; layar lebar: kisi. */}
          <div className="-mx-4 mt-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0 lg:grid lg:grid-cols-2 lg:gap-4 lg:overflow-visible 2xl:grid-cols-3">
            {continueWatching.map((entry) => (
<ContinueCard key={entry.animeId} entry={entry} progress={progress[entry.episodeId]} />
            ))}
          </div>
        </Section>
      )}

      <Section
        title="Sedang tayang"
        action={
          <Link to="/discover" className="link-quiet">
            Lihat semua <ChevronRight size={16} aria-hidden="true" />
          </Link>
        }
      >
        {isPending && <GridSkeleton count={12} className="mt-4" />}
        {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}
        {data && <AnimeGrid items={data.ongoing} />}
      </Section>

      {data && data.completed.length > 0 && (
        <Section title="Baru selesai">
          <AnimeGrid items={data.completed} />
        </Section>
      )}
    </div>
  );
}
