import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import ErrorState from "../components/common/ErrorState";
import { useAnimeDetail } from "../features/anime/useAnimeDetail";
import { useEpisode, useStreamUrl } from "../features/anime/useEpisode";
import { recordWatch } from "../features/library/store";
import { preferredServer } from "../services/api/otakudesu";
import type { StreamServer } from "../types/anime";

const navClass =
  "flex items-center gap-1 rounded-lg bg-zinc-800 px-3 py-1.5 text-sm hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-violet-400";

function Player({ url, title }: { url: string; title: string }) {
  return (
    // Tanpa allow-popups dan allow-top-navigation: iklan di pemutar pihak ketiga tidak bisa membuka jendela baru atau mengambil alih aplikasi.
    <iframe
      src={url}
      title={`Pemutar ${title}`}
      sandbox="allow-scripts allow-same-origin allow-presentation"
      allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
      allowFullScreen
      className="h-full w-full"
    />
  );
}

function WatchContent({ episodeId }: { episodeId: string }) {
  const { data, isPending, isError, error, refetch } = useEpisode(episodeId);
  const [chosenServer, setServer] = useState<StreamServer | null>(null);
  // Tanpa pemutar default yang bisa dipakai, langsung pakai server terbaik.
  const server =
    chosenServer ??
    (data && !data.defaultStreamUrl ? preferredServer(data.servers) : null);
  const stream = useStreamUrl(server);
  // Judul & poster anime untuk riwayat; biasanya sudah ada di cache dari halaman detail.
  const { data: anime } = useAnimeDetail(data?.animeId ?? null);

  useEffect(() => {
    if (!data || !anime) return;
    recordWatch({
      animeId: anime.id,
      animeTitle: anime.title,
      posterUrl: anime.posterUrl,
      episodeId: data.id,
      episodeTitle:
        anime.episodes.find((e) => e.id === data.id)?.title ?? data.title,
    });
  }, [data, anime]);

  if (isPending)
    return (
      <div
        className="aspect-video w-full max-w-5xl animate-pulse rounded-xl bg-zinc-800"
        aria-hidden="true"
      />
    );
  if (isError)
    return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const qualities = [...new Set(data.servers.map((s) => s.quality))];
  const playerUrl = server ? stream.data : data.defaultStreamUrl;

  return (
    <div className="max-w-5xl">
      {data.animeId && (
        <Link
          to={`/anime/${data.animeId}`}
          className="inline-flex items-center gap-1 rounded text-sm text-zinc-400 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-violet-400"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Semua episode
        </Link>
      )}
      <h1 className="mt-2 text-xl font-semibold text-balance">{data.title}</h1>

      <div className="mt-4 flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-black">
        {server && stream.isPending ? (
          <p className="text-sm text-zinc-400">Memuat server {server.name}…</p>
        ) : server && stream.isError ? (
          <p className="px-6 text-center text-sm text-red-200">
            {stream.error.message}
          </p>
        ) : playerUrl ? (
          <Player key={playerUrl} url={playerUrl} title={data.title} />
        ) : (
          <p className="px-6 text-center text-sm text-zinc-400">
            Tidak ada server yang bisa diputar untuk episode ini.
          </p>
        )}
      </div>

      <nav
        aria-label="Navigasi episode"
        className="mt-4 flex items-center justify-between gap-4"
      >
        {data.prevEpisodeId ? (
          <Link to={`/watch/${data.prevEpisodeId}`} className={navClass}>
            <ChevronLeft size={16} aria-hidden="true" /> Sebelumnya
          </Link>
        ) : (
          <span />
        )}
        {data.nextEpisodeId && (
          <Link to={`/watch/${data.nextEpisodeId}`} className={navClass}>
            Berikutnya <ChevronRight size={16} aria-hidden="true" />
          </Link>
        )}
      </nav>

      {qualities.length > 0 && (
        <section className="mt-6" aria-labelledby="server-heading">
          <h2 id="server-heading" className="text-sm font-semibold text-zinc-300">
            Server
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Ganti server kalau video tidak berjalan.
          </p>
          <div className="mt-3 space-y-3">
            {qualities.map((quality) => (
              <div key={quality} className="flex flex-wrap items-center gap-2">
                <span className="w-14 text-xs font-medium text-zinc-400">
                  {quality}
                </span>
                {data.servers
                  .filter((s) => s.quality === quality)
                  .map((s) => (
                    <button
                      key={s.token}
                      onClick={() => setServer(s)}
                      aria-pressed={server?.token === s.token}
                      className="rounded-lg bg-zinc-800 px-3 py-1 text-sm hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-violet-400 aria-pressed:bg-violet-600 aria-pressed:text-white"
                    >
                      {s.name}
                    </button>
                  ))}
              </div>
            ))}
            {chosenServer && data.defaultStreamUrl && (
              <button
                onClick={() => setServer(null)}
                className="text-xs text-zinc-400 underline hover:text-zinc-100"
              >
                Kembali ke pemutar default
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

export default function WatchPage() {
  const { episodeId = "" } = useParams();
  // key: pilihan server direset tiap pindah episode.
  return <WatchContent key={episodeId} episodeId={episodeId} />;
}
