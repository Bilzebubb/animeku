import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { Heart, Play, Star } from "lucide-react";
import AnimeCard, { Poster } from "../components/anime/AnimeCard";
import EpisodeList from "../components/anime/EpisodeList";
import GenreLinks from "../components/anime/GenreLinks";
import { episodeLabel } from "../components/anime/Route";
import ErrorState from "../components/common/ErrorState";
import { useAnimeDetail, useRelatedAnime } from "../features/anime/useAnimeDetail";
import { markEpisodesSeen, toggleFavorite, useLibrary } from "../features/library/store";

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:gap-8" aria-hidden="true">
      <div className="skeleton aspect-3/4 w-40 shrink-0 sm:w-52" />
      <div className="flex-1 space-y-3 pt-2">
        <div className="skeleton h-8 w-2/3 rounded-lg" />
        <div className="skeleton h-4 w-1/3 rounded" />
        <div className="skeleton h-4 w-1/2 rounded" />
        <div className="flex gap-3 pt-4">
          <div className="skeleton h-10 w-40" />
          <div className="skeleton h-10 w-36" />
        </div>
      </div>
    </div>
  );
}

function RelatedAnime({ title, animeId }: { title: string; animeId: string }) {
  const { data } = useRelatedAnime(title, animeId);
  if (!data?.length) return null;
  return (
    <section className="mt-12">
      <h2 className="section-title">Anime terkait</h2>
      <div className="poster-grid mt-4">
        {data.map((anime) => (
          <AnimeCard key={anime.id} anime={anime} />
        ))}
      </div>
    </section>
  );
}

export default function AnimeDetailPage() {
  const { animeId = "" } = useParams();
  // key: rentang, urutan & status gambar direset saat pindah ke anime lain (mis. dari anime terkait).
  return <AnimeDetailContent key={animeId} animeId={animeId} />;
}

function AnimeDetailContent({ animeId }: { animeId: string }) {
  const { data, isPending, isError, error, refetch } = useAnimeDetail(animeId);
  const library = useLibrary();
  // Membuka halaman anime favorit = episode barunya sudah dilihat.
  useEffect(() => {
    if (data) markEpisodesSeen(data.id, data.episodes.length);
  }, [data]);

  if (isPending) return <DetailSkeleton />;
  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  // Sumber mengurutkan episode dari yang terbaru.
  const firstEpisode = data.episodes[data.episodes.length - 1];
  const latestEpisode = data.episodes[0];
  const resume = library.history.find((e) => e.animeId === data.id);
  const primary = resume
    ? { id: resume.episodeId, label: `Lanjut Ep ${episodeLabel(resume.episodeTitle)}` }
    : firstEpisode && { id: firstEpisode.id, label: `Tonton Ep ${episodeLabel(firstEpisode.title)}` };
  const isFavorite = library.favorites.some((e) => e.animeId === data.id);
  const watched = new Set(library.watchedEpisodeIds);
  const watchedCount = data.episodes.filter((e) => watched.has(e.id)).length;
  const meta = [
    data.type,
    data.status,
    // Sumber menulis "Unknown" kalau jumlah episode belum diketahui.
    data.totalEpisodes && /\d/.test(data.totalEpisodes) && `${data.totalEpisodes} episode`,
    data.duration?.replace(/\s*min\.?\s*per\s*ep\.?/i, " mnt/ep"),
  ].filter(Boolean);

  return (
    <div>
      {/* Warna poster sendiri jadi latar kepala halaman. */}
      <div className="relative isolate -mx-4 -mt-5 overflow-hidden px-4 pt-5 pb-2 md:-mx-8 md:-mt-8 md:px-8 md:pt-8 lg:-mx-10 lg:px-10">
        {data.posterUrl && (
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_35%,transparent_95%)]"
          >
            <img
              src={data.posterUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full scale-110 object-cover opacity-35 blur-3xl saturate-150"
            />
            <div className="absolute inset-0 bg-linear-to-b from-ground/30 via-ground/80 via-60% to-ground to-95%" />
          </div>
        )}

        <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
          <Poster
            src={data.posterUrl}
            title={data.title}
            className="aspect-3/4 w-40 shrink-0 rounded-2xl shadow-[0_16px_40px_rgb(0_0_0/0.55)] ring-1 ring-white/8 ring-inset sm:w-52"
          />

          <div className="min-w-0 flex-1 sm:pt-2">
            <h1 className="text-[28px] leading-[1.1] font-bold tracking-[-0.01em] text-balance md:text-[34px]">
              {data.title}
            </h1>
            {data.japaneseTitle && <p className="mt-1.5 text-[15px] text-muted">{data.japaneseTitle}</p>}

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-medium text-ink">
              {data.score && (
                <span className="inline-flex items-center gap-1 rounded-md bg-ink px-2 leading-6 font-bold text-ground tabular-nums">
                  <Star size={13} fill="currentColor" aria-label="Skor" /> {data.score}
                </span>
              )}
              {meta.map((item, index) => (
                <span key={index} className="flex items-center gap-3">
                  {(index > 0 || data.score) && <span className="size-1 rounded-full bg-faint" aria-hidden="true" />}
                  {item}
                </span>
              ))}
            </div>
            {(data.studios || data.aired) && (
              <p className="mt-1.5 text-sm text-muted">{[data.studios, data.aired].filter(Boolean).join(" · ")}</p>
            )}
            {data.genres.length > 0 && (
              <div className="mt-4">
                <GenreLinks genres={data.genres} />
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              {primary && (
                <Link to={`/watch/${primary.id}`} className="btn btn-primary">
                  <Play size={17} fill="currentColor" aria-hidden="true" /> {primary.label}
                </Link>
              )}
              {latestEpisode && latestEpisode.id !== primary?.id && (
                <Link to={`/watch/${latestEpisode.id}`} className="btn btn-secondary">
                  Terbaru: Ep {episodeLabel(latestEpisode.title)}
                </Link>
              )}
              <button
                onClick={() =>
                  toggleFavorite({
                    animeId: data.id,
                    title: data.title,
                    posterUrl: data.posterUrl,
                    seenEpisodeCount: data.episodes.length,
                    notifiedEpisodeCount: null,
                  })
                }
                aria-pressed={isFavorite}
                className="btn btn-secondary aria-pressed:text-accent"
              >
                <Heart size={17} aria-hidden="true" fill={isFavorite ? "currentColor" : "none"} />
                {isFavorite ? "Favorit" : "Tambah ke Favorit"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-12">
        {data.synopsis.length > 0 && (
          <section>
            <h2 className="section-title">Sinopsis</h2>
            <div className="mt-3 max-w-prose space-y-3 text-[15px] leading-relaxed text-muted">
              {data.synopsis.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </section>
        )}

        <section className={data.synopsis.length === 0 ? "lg:col-span-2" : ""}>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="section-title">Daftar episode</h2>
            {data.episodes.length > 0 && (
              <span className="text-sm font-medium text-muted tabular-nums">
                {watchedCount} dari {data.episodes.length} ditonton
              </span>
            )}
          </div>
          {data.episodes.length > 0 && (
            <div
              className="mt-3 h-1 overflow-hidden rounded-full bg-line-strong"
              role="progressbar"
              aria-label="Episode ditonton"
              aria-valuenow={watchedCount}
              aria-valuemin={0}
              aria-valuemax={data.episodes.length}
            >
              <div className="h-full bg-accent" style={{ width: `${(watchedCount / data.episodes.length) * 100}%` }} />
            </div>
          )}
          <div className="mt-4">
            {data.episodes.length === 0 ? (
              <p className="text-sm text-muted">Belum ada episode.</p>
            ) : (
              <EpisodeList episodes={data.episodes} watched={watched} currentId={resume?.episodeId ?? null} />
            )}
          </div>
        </section>
      </div>

      <RelatedAnime title={data.title} animeId={animeId} />
    </div>
  );
}
