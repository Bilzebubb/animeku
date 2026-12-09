import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import EmbedPlayer, { HostButtons, serverButtonClass } from "../components/anime/EmbedPlayer";
import VideoPlayer from "../components/anime/VideoPlayer";
import EpisodeList from "../components/anime/EpisodeList";
import { RouteLine, episodeNumberOf } from "../components/anime/Route";
import ErrorState from "../components/common/ErrorState";
import { useAnimeDetail } from "../features/anime/useAnimeDetail";
import { useEpisode, useOploverzEpisode, useStreamUrl } from "../features/anime/useEpisode";
import { markEpisodesSeen, recordWatch, useLibrary } from "../features/library/store";
import { preferredServer } from "../services/api/otakudesu";
import type { StreamServer } from "../types/anime";

function WatchContent({ episodeId }: { episodeId: string }) {
  const { data, isPending, isError, error, refetch } = useEpisode(episodeId);
  const [chosenServer, setServer] = useState<StreamServer | null>(null);
  const { preferredQuality, watchedEpisodeIds, progress } = useLibrary();
  const watched = new Set(watchedEpisodeIds);
  // Tanpa pemutar default yang bisa dipakai, langsung pakai server terbaik.
  const server =
    chosenServer ??
    (data && !data.defaultStreamUrl ? preferredServer(data.servers, preferredQuality) : null);
  const stream = useStreamUrl(server);
  // URL video bertanda tangan kedaluwarsa setelah 1 jam: ambil ulang sekali, kalau masih gagal minta ganti server.
  const refetchedVideo = useRef(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const chooseServer = (s: StreamServer | null) => {
    refetchedVideo.current = false;
    setVideoFailed(false);
    setBackupIndex(null);
    setServer(s);
  };
  // Mis. internet sempat putus: ambil ulang alamat video server yang sama (posisi tontonan tetap tersimpan).
  const retryStream = () => {
    refetchedVideo.current = false;
    setVideoFailed(false);
    void stream.refetch();
  };
  // Judul & poster anime untuk riwayat; biasanya sudah ada di cache dari halaman detail.
  const { data: anime } = useAnimeDetail(data?.animeId ?? null);
  // Cadangan oploverz: indeks pemutar yang dipilih; null = memakai server otakudesu.
  const [backupIndex, setBackupIndex] = useState<number | null>(null);
  // Episode spesial (mis. "12.5") tidak dicari, supaya tidak memutar episode 12.
  const episodeNumber = Number(data?.title.match(/Episode\s+(\d+)(?![.\d])/i)?.[1]) || null;
  const canBackup = Boolean(anime) && episodeNumber !== null;
  const backup = useOploverzEpisode(anime?.title ?? null, episodeNumber, backupIndex !== null);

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
    markEpisodesSeen(anime.id, anime.episodes.length);
  }, [data, anime]);

  if (isPending)
    return (
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]" aria-hidden="true">
        <div className="skeleton aspect-video w-full rounded-2xl" />
        <div className="skeleton hidden h-64 xl:block" />
      </div>
    );
  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const qualities = [...new Set(data.servers.map((s) => s.quality))];
  const source = server
    ? stream.data
    : data.defaultStreamUrl
      ? { kind: "embed" as const, url: data.defaultStreamUrl }
      : undefined;
  const playerMessage = "px-6 text-center text-sm text-muted";

  return (
    <div className="grid gap-x-8 gap-y-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        <div className="-mx-4 flex aspect-video items-center justify-center overflow-hidden bg-black md:mx-0 md:rounded-2xl md:ring-1 md:ring-line">
          {backupIndex !== null ? (
            backup.isPending ? (
              <p className={playerMessage}>Mencari episode ini di oploverz…</p>
            ) : backup.isError ? (
              <ErrorState className="mx-6" message={backup.error.message} onRetry={() => backup.refetch()} />
            ) : backup.data ? (
              <EmbedPlayer
                key={backup.data.streams[backupIndex]}
                url={backup.data.streams[backupIndex] ?? backup.data.streams[0]}
                title={backup.data.title}
              />
            ) : (
              <p className={playerMessage}>Episode ini tidak ditemukan di oploverz.</p>
            )
          ) : server && stream.isPending ? (
            <p className={playerMessage}>Memuat server {server.name}…</p>
          ) : server && (stream.isError || videoFailed) ? (
            <ErrorState
              className="mx-6"
              message={
                stream.isError
                  ? stream.error.message
                  : "Video tidak bisa diputar. Coba lagi atau pilih server lain."
              }
              onRetry={stream.isFetching ? undefined : retryStream}
            />
          ) : source?.kind === "video" ? (
            <VideoPlayer
              key={source.url}
              url={source.url}
              episodeId={data.id}
              nextEpisodeId={data.nextEpisodeId}
              onError={() => {
                if (refetchedVideo.current) return setVideoFailed(true);
                refetchedVideo.current = true;
                stream.refetch();
              }}
            />
          ) : source ? (
            <EmbedPlayer key={source.url} url={source.url} title={data.title} />
          ) : (
            <p className={playerMessage}>Tidak ada server yang bisa diputar untuk episode ini.</p>
          )}
        </div>

        {backupIndex !== null && backup.data && (
          <p className="mt-2 text-[13px] text-muted">Diputar dari oploverz: {backup.data.title}</p>
        )}

        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl leading-tight font-bold text-balance">{data.title}</h1>
            <RouteLine
              current={episodeNumberOf(data.title)}
              progress={progress[data.id]}
              hasNext={Boolean(data.nextEpisodeId && !watched.has(data.nextEpisodeId))}
              className="mt-3 max-w-sm"
            />
            {data.animeId && (
              <Link to={`/anime/${data.animeId}`} className="link-quiet mt-1.5">
                <ArrowLeft size={16} aria-hidden="true" /> {anime ? `${anime.title} · semua episode` : "Semua episode"}
              </Link>
            )}
          </div>
          <nav aria-label="Navigasi episode" className="flex gap-2">
            {data.prevEpisodeId && (
              <Link to={`/watch/${data.prevEpisodeId}`} className="btn btn-secondary">
                <ChevronLeft size={18} aria-hidden="true" /> Sebelumnya
              </Link>
            )}
            {data.nextEpisodeId && (
              <Link to={`/watch/${data.nextEpisodeId}`} className="btn btn-primary">
                Berikutnya <ChevronRight size={18} aria-hidden="true" />
              </Link>
            )}
          </nav>
        </div>
      </div>

      <aside className="space-y-6">
        {(qualities.length > 0 || canBackup) && (
          <section className="panel p-4" aria-labelledby="server-heading">
            <h2 id="server-heading" className="text-base font-bold">
              Server
            </h2>
            <p className="mt-0.5 text-[13px] text-muted">Ganti server kalau video tidak berjalan.</p>
            <div className="mt-4 space-y-3">
              {qualities.map((quality) => (
                <div key={quality} className="flex gap-3">
                  <span className="w-16 shrink-0 pt-2 text-[13px] font-bold text-muted tabular-nums">{quality}</span>
                  <div className="flex flex-wrap gap-2">
                    {data.servers
                      .filter((s) => s.quality === quality)
                      .map((s) => (
                        <button
                          key={s.token}
                          onClick={() => chooseServer(s)}
                          aria-pressed={backupIndex === null && server?.token === s.token}
                          className={serverButtonClass}
                        >
                          {s.name}
                        </button>
                      ))}
                  </div>
                </div>
              ))}
              {canBackup && (
                <div className="flex gap-3 border-t border-line pt-3">
                  <span className="w-16 shrink-0 pt-2 text-[13px] font-bold text-muted">Cadangan</span>
                  <div className="flex flex-wrap gap-2">
                    {backupIndex !== null && backup.data ? (
                      <HostButtons urls={backup.data.streams} selected={backupIndex} onSelect={setBackupIndex} />
                    ) : (
                      <button
                        onClick={() => setBackupIndex(0)}
                        aria-pressed={backupIndex !== null}
                        className={serverButtonClass}
                      >
                        oploverz
                      </button>
                    )}
                  </div>
                </div>
              )}
              {(chosenServer || backupIndex !== null) && data.defaultStreamUrl && (
                <button onClick={() => chooseServer(null)} className="btn btn-sm btn-ghost -ml-3">
                  Kembali ke pemutar default
                </button>
              )}
            </div>
          </section>
        )}

        {anime && anime.episodes.length > 1 && (
          <section className="panel p-4" aria-labelledby="episodes-heading">
            <h2 id="episodes-heading" className="mb-3 text-base font-bold">
              Episode
            </h2>
            <EpisodeList episodes={anime.episodes} watched={watched} currentId={data.id} />
          </section>
        )}
      </aside>
    </div>
  );
}

export default function WatchPage() {
  const { episodeId = "" } = useParams();
  // key: pilihan server direset tiap pindah episode.
  return <WatchContent key={episodeId} episodeId={episodeId} />;
}
