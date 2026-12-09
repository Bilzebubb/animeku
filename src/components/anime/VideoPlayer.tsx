import { useRef } from "react";
import { useNavigate } from "react-router";
import { saveProgress, useLibrary } from "../../features/library/store";

// Pemutar video sendiri (MP4 langsung): lanjut dari posisi terakhir, progres disimpan, lanjut ke episode berikutnya.
const SAVE_EVERY_MS = 5000;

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

  const save = (video: HTMLVideoElement) => {
    lastSave.current = Date.now();
    saveProgress(episodeId, video.currentTime, video.duration);
  };

  return (
    <video
      src={url}
      controls
      autoPlay
      playsInline
      className="h-full w-full"
      onLoadedMetadata={(e) => {
        // Lanjut dari posisi terakhir, kecuali baru mulai atau sudah hampir selesai.
        if (saved && saved.position > 10 && saved.duration - saved.position > 30)
          e.currentTarget.currentTime = saved.position;
      }}
      onTimeUpdate={(e) => {
        if (Date.now() - lastSave.current >= SAVE_EVERY_MS && e.currentTarget.currentTime > 0)
          save(e.currentTarget);
      }}
      onPause={(e) => save(e.currentTarget)}
      onEnded={(e) => {
        save(e.currentTarget);
        if (nextEpisodeId) navigate(`/watch/${nextEpisodeId}`);
      }}
      onError={onError}
    />
  );
}
