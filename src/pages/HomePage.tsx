import { useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { useQueries } from "@tanstack/react-query";
import { ChevronRight, Play, Search, Star, X } from "lucide-react";
import AnimeCard, { Poster } from "../components/anime/AnimeCard";
import GenreLinks from "../components/anime/GenreLinks";
import PagedAnimeGrid, { GridSkeleton } from "../components/anime/PagedAnimeGrid";
import { RouteLine, episodeLabel, episodeNumberOf } from "../components/anime/Route";
import ErrorState from "../components/common/ErrorState";
import { timeAgo } from "../components/common/timeAgo";
import { useHome } from "../features/anime/useHome";
import { animeDetailQuery, useAnimeDetail } from "../features/anime/useAnimeDetail";
import { useAnimeList, type AnimeListKind } from "../features/anime/useAnimeList";
import { useGenres } from "../features/anime/useGenres";
import { useSearch } from "../features/anime/useSearch";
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

// Kotak cari di atas Beranda; kata kunci disimpan di URL (?q=) supaya hasil tetap ada saat kembali dari detail.
function SearchBar({ query, onSearch }: { query: string; onSearch: (value: string) => void }) {
  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(new FormData(event.currentTarget).get("q")?.toString().trim() ?? "");
      }}
      className="flex max-w-2xl gap-2"
    >
      <label htmlFor="search-input" className="sr-only">
        Cari judul anime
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
          placeholder="Cari anime, mis. One Piece"
          className="h-11 w-full rounded-[10px] border border-line-strong bg-panel pr-3 pl-11 text-[15px] text-ink caret-accent transition-colors placeholder:text-faint hover:border-faint focus:border-accent focus-visible:outline-none"
        />
      </div>
      <button type="submit" className="btn btn-primary h-11 px-5">
        Cari
      </button>
    </form>
  );
}

function SearchResults({ query, onClear }: { query: string; onClear: () => void }) {
  const { data, isFetching, isError, error, refetch } = useSearch(query);
  return (
    <Section
      title={`Hasil untuk "${query}"`}
      action={
        <button onClick={onClear} className="link-quiet">
          <X size={16} aria-hidden="true" /> Tutup
        </button>
      }
    >
      {isFetching && !data && <GridSkeleton count={6} className="mt-4" />}
      {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}
      {data && (
        <>
          <p className="mt-1 text-sm font-medium text-muted" role="status">
            {data.length === 0
              ? "Tidak ada yang cocok. Coba kata kunci lain atau judul dalam bahasa Jepang."
              : `${data.length} hasil`}
          </p>
          {data.length > 0 && (
            <div className="poster-grid mt-4" aria-busy={isFetching}>
              {data.map((anime) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>
          )}
        </>
      )}
    </Section>
  );
}

// Top 10: anime yang sedang tayang dan baru selesai, diurutkan menurut skor dari halaman detailnya
// (cache yang sama dengan halaman detail). Sumber tidak punya daftar populer, jadi skor yang dipakai.
function TopTen({ items }: { items: AnimeSummary[] }) {
  const details = useQueries({ queries: items.map((anime) => animeDetailQuery(anime.id)) });
  // Tunggu semua selesai supaya urutan tidak melompat-lompat saat skor masuk satu per satu.
  const settled = details.every((detail) => !detail.isPending);
  const ranked = items
    .map((anime, index) => ({ anime, score: Number.parseFloat(details[index].data?.score ?? "") }))
    .filter((entry) => !Number.isNaN(entry.score))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  if (settled && ranked.length === 0) return null;
  return (
    <Section title="Top 10 anime baru">
      <p className="mt-1 text-sm text-muted">Skor tertinggi dari anime yang sedang tayang dan baru selesai.</p>
      <ol className="-mx-4 mt-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0 lg:grid lg:grid-cols-5 lg:gap-x-5 lg:gap-y-6 lg:overflow-visible 2xl:grid-cols-10">
        {settled
          ? ranked.map(({ anime, score }, index) => (
              <li key={anime.id} className="w-36 shrink-0 snap-start sm:w-40 lg:w-auto">
                <Link to={animeHref(anime.id)} className="group block rounded-xl">
                  <div className="relative">
                    <Poster
                      src={anime.posterUrl}
                      title={anime.title}
                      className="aspect-3/4 rounded-xl ring-1 ring-white/6 ring-inset transition-[transform,box-shadow] duration-200 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_12px_28px_rgb(0_0_0/0.5)]"
                    />
                    {/* Peringkat: angka besar di pojok bawah, di atas gradasi gelap supaya terbaca di poster terang. */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 flex h-1/2 items-end rounded-b-xl bg-linear-to-t from-black/85 to-transparent px-3 pb-1 text-5xl leading-none font-extrabold text-ink tabular-nums"
                    >
                      {index + 1}
                    </span>
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-ground/90 px-1.5 text-xs leading-[22px] font-bold text-ink tabular-nums shadow-[0_2px_8px_rgb(0_0_0/0.45)]">
                      <Star size={12} fill="currentColor" className="text-[#f7c531]" aria-hidden="true" />
                      {score.toFixed(2)}
                    </span>
                  </div>
                  <h3 className="mt-2.5 line-clamp-2 text-[15px] leading-snug font-semibold text-ink transition-colors group-hover:text-accent">
                    <span className="sr-only">Peringkat {index + 1}: </span>
                    {anime.title}
                  </h3>
                </Link>
              </li>
            ))
          : Array.from({ length: 10 }).map((_, index) => (
              <li key={index} className="w-36 shrink-0 sm:w-40 lg:w-auto" aria-hidden="true">
                <div className="skeleton aspect-3/4" />
                <div className="skeleton mt-2.5 h-4 w-3/4 rounded" />
              </li>
            ))}
      </ol>
    </Section>
  );
}

const LISTS: { status: AnimeListKind; label: string }[] = [
  { status: "ongoing", label: "Sedang tayang" },
  { status: "complete", label: "Tamat" },
  { status: "movie", label: "Movie" },
];

// Bekas halaman Jelajah: genre + daftar berhalaman per status.
function Browse() {
  const [status, setStatus] = useState<AnimeListKind>("ongoing");
  const [page, setPage] = useState(1);
  const list = useAnimeList(status, page);
  const { data: genres } = useGenres();

  return (
    <Section title="Jelajahi">
      {genres && <GenreLinks genres={genres} className="scroll-row mt-4" />}
      <div className="mt-5 flex gap-2" role="group" aria-label="Status anime">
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
    </Section>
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
  const [params, setParams] = useSearchParams();
  const query = params.get("q")?.trim() ?? "";
  const continueWatching = history.slice(0, 6);

  return (
    <div className="space-y-12">
      <h1 className="sr-only">Beranda</h1>
      <SearchBar query={query} onSearch={(value) => setParams(value ? { q: value } : {})} />

      {/* Sedang mencari: hasil menggantikan isi Beranda sampai ditutup. */}
      {query ? (
        <SearchResults query={query} onClear={() => setParams({})} />
      ) : (
        <>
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

      {isPending && <GridSkeleton count={10} className="mt-4" />}
      {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}
      {data && <TopTen items={[...data.ongoing, ...data.completed]} />}

      <Browse />
        </>
      )}
    </div>
  );
}
