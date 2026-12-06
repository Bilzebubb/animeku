import type { EpisodeProgress } from "../../features/library/store";

export function formatTime(seconds: number): string {
  const s = Math.floor(seconds);
  const pad = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}

export default function ProgressBar({
  progress,
  className = "",
}: {
  progress: EpisodeProgress;
  className?: string;
}) {
  const percent = Math.round((progress.position / progress.duration) * 100);
  return (
    <div
      role="progressbar"
      aria-label="Progres tontonan"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-1 overflow-hidden rounded-full bg-zinc-700 ${className}`}
    >
      <div className="h-full bg-violet-500" style={{ width: `${percent}%` }} />
    </div>
  );
}
