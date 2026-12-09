import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { FastForward, PictureInPicture2 } from "lucide-react";
import { saveProgress, useLibrary } from "../../features/library/store";

// Pemutar video sendiri (MP4 langsung): lanjut dari posisi terakhir, progres disimpan, lanjut ke episode berikutnya.
// Di atas kontrol bawaan: lewati opening (+85 dtk), kecepatan putar, dan picture-in-picture (kalau didukung; di Android
// jendela kecil muncul sendiri saat video layar penuh lalu tombol Home ditekan, lihat MainActivity).
const SAVE_EVERY_MS = 5000;
const SKIP_SECONDS = 85;
const RATES = [1, 1.25, 1.5, 2];
const RATE_KEY = "animeku:playback-rate";
const HIDE_AFTER_MS = 2500;

function savedRate() {
  const rate = Number(localStorage.getItem(RATE_KEY));
  return RATES.includes(rate) ? rate : 1;
}

export default function VideoPlayer({
  url,
  episodeId,
  nextEpisodeId,
  onError,
}: {
  url: string;
  episodeId: string;
  nextEpisodeId: string | null;
  onError: () => void;
}) {
  const navigate = useNavigate();
  const saved = useLibrary().progress[episodeId];
  const lastSave = useRef(0);
  const video = useRef<HTMLVideoElement>(null);
  const [rate, setRate] = useState(savedRate);
  const [paused, setPaused] = useState(true);
  const [active, setActive] = useState(true); // tombol tampil sebentar setelah disentuh/digerakkan
  const hideTimer = useRef(0);

  const save = (element: HTMLVideoElement) => {
    lastSave.current = Date.now();
    saveProgress(episodeId, element.currentTime, element.duration);
  };

  const wake = () => {
    setActive(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setActive(false), HIDE_AFTER_MS);
  };
  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  const skip = () => {
    const element = video.current;
    if (!element || !Number.isFinite(element.duration)) return;
    element.currentTime = Math.min(element.duration - 1, element.currentTime + SKIP_SECONDS);
    wake();
  };
  const cycleRate = () => {
    // Dari video, bukan state: ketukan cepat beruntun belum melihat render terbaru.
    const current = video.current?.playbackRate ?? rate;
    const next = RATES[(RATES.indexOf(current) + 1) % RATES.length];
    setRate(next);
    localStorage.setItem(RATE_KEY, String(next));
    if (video.current) video.current.defaultPlaybackRate = video.current.playbackRate = next;
    wake();
  };
  const pictureInPicture = () => {
    const element = video.current;
    if (!element) return;
    void (document.pictureInPictureElement === element
      ? document.exitPictureInPicture()
      : element.requestPictureInPicture()
    ).catch(() => {});
  };
  const canPip = typeof document !== "undefined" && document.pictureInPictureEnabled;

  const chip =
    "inline-flex h-9 items-center gap-1.5 rounded-full bg-black/60 px-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-black/80";

  return (
    <div className="relative h-full w-full" onPointerMove={wake} onPointerDown={wake}>
      <video
        ref={video}
        src={url}
        controls
        autoPlay
        playsInline
        className="h-full w-full"
        onLoadedMetadata={(e) => {
          // defaultPlaybackRate bertahan saat sumber dimuat ulang; playbackRate saja kembali ke 1.
          e.currentTarget.defaultPlaybackRate = e.currentTarget.playbackRate = rate;
          // Lanjut dari posisi terakhir, kecuali baru mulai atau sudah hampir selesai.
          if (saved && saved.position > 10 && saved.duration - saved.position > 30)
            e.currentTarget.currentTime = saved.position;
        }}
        // Kecepatan juga bisa diganti dari menu kontrol bawaan (desktop): samakan tombolnya.
        onRateChange={(e) => {
          if (e.currentTarget.playbackRate !== rate && RATES.includes(e.currentTarget.playbackRate))
            setRate(e.currentTarget.playbackRate);
        }}
        onPlay={() => {
          setPaused(false);
          wake();
        }}
        onTimeUpdate={(e) => {
          if (Date.now() - lastSave.current >= SAVE_EVERY_MS && e.currentTarget.currentTime > 0)
            save(e.currentTarget);
        }}
        onPause={(e) => {
          setPaused(true);
          save(e.currentTarget);
        }}
        onEnded={(e) => {
          save(e.currentTarget);
          if (nextEpisodeId) navigate(`/watch/${nextEpisodeId}`);
        }}
        onError={onError}
      />
      <div
        className={`absolute top-2 right-2 flex gap-2 transition-opacity duration-200 ${
          paused || active ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <button type="button" onClick={skip} className={chip} aria-label={`Lewati ${SKIP_SECONDS} detik`}>
          <FastForward size={15} aria-hidden="true" />
          {SKIP_SECONDS} dtk
        </button>
        <button type="button" onClick={cycleRate} className={`${chip} tabular-nums`} aria-label={`Kecepatan ${rate}×, ketuk untuk mengganti`}>
          {rate}×
        </button>
        {canPip && (
          <button type="button" onClick={pictureInPicture} className={chip} aria-label="Jendela kecil (picture-in-picture)">
            <PictureInPicture2 size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
