import { useRef, useState } from "react";
import { useParams } from "react-router";
import { Heart, Play } from "lucide-react";
import { Poster, PosterBackdrop } from "../components/anime/AnimeCard";
import { formatDuration, formatStatus } from "../services/api/sourceText";
import EmbedPlayer, { HostButtons } from "../components/anime/EmbedPlayer";
import VideoPlayer from "../components/anime/VideoPlayer";
import GenreLinks from "../components/anime/GenreLinks";
import ErrorState from "../components/common/ErrorState";
import { useGenres } from "../features/anime/useGenres";
import { useOploverzMovie, useOploverzStreams } from "../features/anime/useEpisode";
import { recordWatch, toggleFavorite, useLibrary } from "../features/library/store";
import { haptic } from "../nativeFeel";
import { oploverzId } from "../services/api/ids";


// Movie dari oploverz: detail dan pemutar di satu halaman (movie hanya punya satu video).
export default function MoviePage() {
  const { slug = "" } = useParams();
  // key: pemutar & pilihan host direset saat pindah ke movie lain (mis. dari anime terkait).
  return <MovieContent key={slug} slug={slug} />;
}

function MovieContent({ slug }: { slug: string }) {
  const { data, isPending, isError, error, refetch } = useOploverzMovie(slug);
  const library = useLibrary();
  const { data: otakudesuGenres } = useGenres();
  // Indeks pemutar yang dipilih; null = belum ditonton (pemutar beriklan baru dimuat setelah diminta).
  const [hostIndex, setHostIndex] = useState<number | null>(null);
  const streams = useOploverzStreams(data?.episodeUrl ?? null, hostIndex !== null);
  const refetched = useRef(false);
  const [videoFailed, setVideoFailed] = useState(false);

  if (isPending)
    return <div className="skeleton aspect-video w-full max-w-5xl rounded-2xl" aria-hidden="true" />;
  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const id = oploverzId(slug);
  // Pemutar yang dipilih (indeks di luar daftar → yang pertama).
  const current = hostIndex !== null ? (streams.data?.[hostIndex] ?? streams.data?.[0]) : undefined;
  const isFavorite = library.favorites.some((e) => e.animeId === id);
  const watchedBefore = library.history.some((e) => e.animeId === id);
  const value = (label: string) => data.info.find((row) => row.label === label)?.value;
  const status = value("Status");
  const duration = value("Duration");
  const meta = [value("Type"), status && formatStatus(status), duration && formatDuration(duration, false)].filter(Boolean);
  const credits = [value("Studio"), value("Season")].filter(Boolean);
  // Halaman genre memakai otakudesu: hanya genre yang juga ada di sana (selama daftarnya belum dimuat, semua).
  const genres = data.genres.filter(
    (genre) => !otakudesuGenres || otakudesuGenres.some((known) => known.id === genre.id),
  );

  const watch = () => {
    setHostIndex(0);
    recordWatch({ animeId: id, animeTitle: data.title, posterUrl: data.posterUrl, episodeId: id, episodeTitle: "Movie" });
  };

  return (
    <div className="max-w-5xl">
      {hostIndex !== null && (
        <section aria-label="Pemutar">
          <div className="-mx-4 flex aspect-video items-center justify-center overflow-hidden bg-black md:mx-0 md:rounded-2xl md:ring-1 md:ring-line">
            {streams.isPending ? (
              <p className="text-sm text-muted">Memuat pemutar…</p>
            ) : streams.isError ? (
              <ErrorState className="mx-6" message={streams.error.message} onRetry={() => streams.refetch()} />
            ) : current!.source.kind === "video" && !videoFailed ? (
              <VideoPlayer
                key={current!.source.url}
                url={current!.source.url}
                episodeId={id}
                nextEpisodeId={null}
                // URL MP4 kedaluwarsa setelah 1 jam: ambil ulang sekali, kalau masih gagal tampilkan pesan.
                onError={() => {
                  if (refetched.current) return setVideoFailed(true);
                  refetched.current = true;
                  void streams.refetch();
                }}
              />
            ) : videoFailed ? (
              <p className="px-6 text-center text-sm text-muted">Video tidak bisa diputar. Coba server lain.</p>
            ) : (
              <EmbedPlayer
                key={current!.source.url}
                url={current!.source.url}
                title={data.title}
              />
            )}
          </div>
          {streams.data && streams.data.length > 1 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[13px] font-bold text-muted">Server</span>
              <HostButtons
                urls={streams.data.map((s) => s.embedUrl)}
                selected={hostIndex}
                onSelect={(index) => {
                  refetched.current = false;
                  setVideoFailed(false);
                  setHostIndex(index);
                }}
              />
            </div>
          )}
          <p className="mt-2 text-[13px] text-muted">Diputar dari oploverz.</p>
        </section>
      )}

      <PosterBackdrop src={data.posterUrl} flush={hostIndex === null}>
        <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
        <Poster
          src={data.posterUrl}
          title={data.title}
          className="aspect-3/4 w-40 shrink-0 rounded-2xl shadow-[0_16px_40px_rgb(0_0_0/0.55)] ring-1 ring-white/8 ring-inset sm:w-52"
        />

        <div className="min-w-0 flex-1">
          <h1 className="text-[28px] leading-[1.1] font-bold tracking-[-0.01em] text-balance md:text-[34px]">{data.title}</h1>
          {meta.length > 0 && <p className="mt-4 text-sm font-medium text-ink">{meta.join(" · ")}</p>}
          {credits.length > 0 && <p className="mt-1.5 text-sm text-muted">{credits.join(" · ")}</p>}
          {genres.length > 0 && (
            <div className="mt-3">
              <GenreLinks genres={genres} />
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            {data.episodeUrl && hostIndex === null && (
              <button onClick={watch} className="btn btn-primary">
                <Play size={17} fill="currentColor" aria-hidden="true" /> {watchedBefore ? "Tonton lagi" : "Tonton movie"}
              </button>
            )}
            <button
              onClick={() => {
                haptic();
                toggleFavorite({
                  animeId: id,
                  title: data.title,
                  posterUrl: data.posterUrl,
                  seenEpisodeCount: null,
                  notifiedEpisodeCount: null,
                });
              }}
              aria-pressed={isFavorite}
              className="btn btn-secondary aria-pressed:text-accent"
            >
              <Heart size={17} aria-hidden="true" fill={isFavorite ? "currentColor" : "none"} />
              {isFavorite ? "Favorit" : "Tambah ke Favorit"}
            </button>
          </div>
          {!data.episodeUrl && <p className="mt-3 text-sm text-muted">Video movie ini belum tersedia.</p>}
        </div>
      </div>
      </PosterBackdrop>

      {data.synopsis.length > 0 && (
        <section className="mt-8">
          <h2 className="section-title">Sinopsis</h2>
          <div className="mt-3 max-w-prose space-y-3 text-[15px] leading-relaxed text-muted">
            {data.synopsis.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
