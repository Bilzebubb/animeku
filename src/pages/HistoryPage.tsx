import { useState } from "react";
import { Link } from "react-router";
import { ImageOff, Play, X } from "lucide-react";
import ProgressBar, { formatTime } from "../components/common/ProgressBar";
import {
  clearHistory,
  removeHistory,
  useLibrary,
} from "../features/library/store";

const relativeTime = new Intl.RelativeTimeFormat("id", { numeric: "auto" });
const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

function timeAgo(timestamp: number): string {
  const diff = timestamp - Date.now();
  for (const [unit, ms] of units) {
    if (Math.abs(diff) >= ms) return relativeTime.format(Math.round(diff / ms), unit);
  }
  return "baru saja";
}

export default function HistoryPage() {
  const { history, progress } = useLibrary();
  const [confirmingClear, setConfirmingClear] = useState(false);

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Watch History</h1>
        {history.length > 0 &&
          (confirmingClear ? (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-zinc-400">Hapus semua riwayat?</span>
              <button
                onClick={() => {
                  clearHistory();
                  setConfirmingClear(false);
                }}
                className="rounded-lg bg-red-900/60 px-3 py-1.5 text-red-100 hover:bg-red-900 focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                Hapus
              </button>
              <button
                onClick={() => setConfirmingClear(false)}
                className="rounded-lg px-3 py-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmingClear(true)}
              className="rounded-lg px-3 py-1.5 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-violet-400"
            >
              Hapus semua
            </button>
          ))}
      </div>

      {history.length === 0 ? (
        <p className="mt-2 text-sm text-zinc-400">
          Belum ada riwayat. Episode yang kamu tonton akan muncul di sini.
        </p>
      ) : (
        <ul className="mt-6 space-y-2">
          {history.map((entry) => (
            <li
              key={entry.animeId}
              className="flex items-center gap-4 rounded-xl bg-zinc-900 p-2 pr-3"
            >
              <Link
                to={`/anime/${entry.animeId}`}
                className="flex h-20 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-800 text-zinc-500 focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                {entry.posterUrl ? (
                  <img
                    src={entry.posterUrl}
                    alt={`Poster ${entry.animeTitle}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageOff size={20} aria-label="Poster tidak tersedia" />
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  to={`/anime/${entry.animeId}`}
                  className="line-clamp-1 font-medium text-zinc-100 hover:text-violet-300"
                >
                  {entry.animeTitle}
                </Link>
                <p className="mt-0.5 text-sm text-zinc-400">
                  {entry.episodeTitle} • {timeAgo(entry.watchedAt)}
                </p>
                {progress[entry.episodeId] && (
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-zinc-400">
                    <ProgressBar progress={progress[entry.episodeId]} className="max-w-48 flex-1" />
                    {formatTime(progress[entry.episodeId].position)} / {formatTime(progress[entry.episodeId].duration)}
                  </div>
                )}
              </div>
              <Link
                to={`/watch/${entry.episodeId}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
              >
                <Play size={14} aria-hidden="true" /> Lanjut
              </Link>
              <button
                onClick={() => removeHistory(entry.animeId)}
                aria-label={`Hapus ${entry.animeTitle} dari riwayat`}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
