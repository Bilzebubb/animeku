import { useState } from "react";
import { Link, useParams } from "react-router";
import { Check, Heart, ImageOff, Play } from "lucide-react";
import ErrorState from "../components/common/ErrorState";
import { useAnimeDetail } from "../features/anime/useAnimeDetail";
import { toggleFavorite, useLibrary } from "../features/library/store";

const buttonClass =
  "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400";

function DetailSkeleton() {
  return (
    <div className="flex animate-pulse gap-6" aria-hidden="true">
      <div className="aspect-3/4 w-48 shrink-0 rounded-xl bg-zinc-800" />
      <div className="flex-1 space-y-3">
        <div className="h-7 w-2/3 rounded bg-zinc-800" />
        <div className="h-4 w-1/3 rounded bg-zinc-800" />
        <div className="h-20 w-full rounded bg-zinc-800" />
      </div>
    </div>
  );
}

export default function AnimeDetailPage() {
  const { animeId = "" } = useParams();
  const { data, isPending, isError, error, refetch } = useAnimeDetail(animeId);
  const [imageFailed, setImageFailed] = useState(false);
  const library = useLibrary();

  if (isPending) return <DetailSkeleton />;
  if (isError)
    return <ErrorState message={error.message} onRetry={() => refetch()} />;

  // Sumber mengurutkan episode dari yang terbaru.
  const firstEpisode = data.episodes[data.episodes.length - 1];
  const latestEpisode = data.episodes[0];
  const resume = library.history.find((e) => e.animeId === data.id);
  const primary = resume
    ? { id: resume.episodeId, label: `Lanjut ${resume.episodeTitle}` }
    : firstEpisode && { id: firstEpisode.id, label: `Tonton ${firstEpisode.title}` };
  const isFavorite = library.favorites.some((e) => e.animeId === data.id);
  const watched = new Set(library.watchedEpisodeIds);
  const meta = [
    data.type,
    data.status,
    data.totalEpisodes && `${data.totalEpisodes} episode`,
    data.duration,
    data.score && `Skor ${data.score}`,
  ].filter(Boolean);

  return (
    <div className="max-w-5xl">
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="aspect-3/4 w-48 shrink-0 overflow-hidden rounded-xl bg-zinc-800">
          {data.posterUrl && !imageFailed ? (
            <img
              src={data.posterUrl}
              alt={`Poster ${data.title}`}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-zinc-500">
              <ImageOff size={32} aria-label="Poster tidak tersedia" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold text-balance">{data.title}</h1>
          {data.japaneseTitle && (
            <p className="mt-1 text-sm text-zinc-400">{data.japaneseTitle}</p>
          )}
          {meta.length > 0 && (
            <p className="mt-3 text-sm text-zinc-300">{meta.join(" • ")}</p>
          )}
          {(data.studios || data.aired) && (
            <p className="mt-1 text-sm text-zinc-400">
              {[data.studios, data.aired].filter(Boolean).join(" • ")}
            </p>
          )}
          {data.genres.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Genre">
              {data.genres.map((genre) => (
                <li
                  key={genre}
                  className="rounded-md bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300"
                >
                  {genre}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            {primary && (
              <Link
                to={`/watch/${primary.id}`}
                className={`${buttonClass} bg-violet-600 text-white hover:bg-violet-500`}
              >
                <Play size={16} aria-hidden="true" /> {primary.label}
              </Link>
            )}
            {latestEpisode && latestEpisode.id !== primary?.id && (
              <Link
                to={`/watch/${latestEpisode.id}`}
                className={`${buttonClass} bg-zinc-800 hover:bg-zinc-700`}
              >
                Terbaru: {latestEpisode.title}
              </Link>
            )}
            <button
              onClick={() =>
                toggleFavorite({
                  animeId: data.id,
                  title: data.title,
                  posterUrl: data.posterUrl,
                })
              }
              aria-pressed={isFavorite}
              className={`${buttonClass} bg-zinc-800 hover:bg-zinc-700 aria-pressed:text-rose-300`}
            >
              <Heart
                size={16}
                aria-hidden="true"
                fill={isFavorite ? "currentColor" : "none"}
              />
              {isFavorite ? "Favorit" : "Tambah ke Favorit"}
            </button>
          </div>
        </div>
      </div>

      {data.synopsis.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold">Sinopsis</h2>
          <div className="mt-2 max-w-prose space-y-3 text-sm leading-relaxed text-zinc-300">
            {data.synopsis.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Daftar Episode</h2>
        {data.episodes.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-400">Belum ada episode.</p>
        ) : (
          <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2">
            {data.episodes.map((episode) => (
              <li key={episode.id}>
                <Link
                  to={`/watch/${episode.id}`}
                  className={`flex items-center gap-1.5 truncate rounded-lg bg-zinc-900 px-3 py-2 text-sm hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-violet-400 ${
                    watched.has(episode.id) ? "text-zinc-500" : "text-zinc-200"
                  }`}
                >
                  {watched.has(episode.id) && (
                    <Check size={14} className="shrink-0" aria-label="Sudah ditonton" />
                  )}
                  {episode.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
