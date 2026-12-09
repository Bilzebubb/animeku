import { useState } from "react";
import { Link } from "react-router";
import { History as HistoryIcon, Play, Trash2, X } from "lucide-react";
import { Poster } from "../components/anime/AnimeCard";
import { RouteLine, episodeNumberOf } from "../components/anime/Route";
import EmptyState from "../components/common/EmptyState";
import { timeAgo } from "../components/common/timeAgo";
import { formatTime } from "../components/common/ProgressBar";
import { animeHref, watchHref } from "../services/api/ids";
import {
  clearHistory,
  removeHistory,
  useLibrary,
} from "../features/library/store";

export default function HistoryPage() {
  const { history, progress } = useLibrary();
  const [confirmingClear, setConfirmingClear] = useState(false);

  return (
    <div className="max-w-4xl">
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">Riwayat</h1>
        {/* Aksi merusak dipisah dari daftar dan perlu konfirmasi. */}
        {history.length > 0 &&
          (confirmingClear ? (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted">Hapus semua riwayat?</span>
              <button
                onClick={() => {
                  clearHistory();
                  setConfirmingClear(false);
                }}
                className="btn btn-sm btn-danger"
              >
                Hapus
              </button>
              <button onClick={() => setConfirmingClear(false)} className="btn btn-sm btn-ghost">
                Batal
              </button>
            </div>
          ) : (
            <button onClick={() => setConfirmingClear(true)} className="btn btn-sm btn-danger">
              <Trash2 size={14} aria-hidden="true" /> Hapus semua
            </button>
          ))}
      </div>

      {history.length === 0 ? (
        <EmptyState icon={HistoryIcon} title="Belum ada riwayat" className="mt-6">
          Episode yang kamu tonton akan muncul di sini, lengkap dengan posisi terakhirnya.
        </EmptyState>
      ) : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel">
          {history.map((entry) => {
            const saved = progress[entry.episodeId];
            return (
              <li key={entry.animeId} className="flex items-center gap-3 p-3 sm:gap-4 sm:pr-4 transition-colors hover:bg-raised/50">
                <Link to={animeHref(entry.animeId)} tabIndex={-1} aria-hidden="true" className="shrink-0">
                  <Poster src={entry.posterUrl} title={entry.animeTitle} className="h-24 w-16 rounded-lg sm:w-[68px]" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    to={animeHref(entry.animeId)}
                    className="line-clamp-1 rounded text-base font-bold transition-colors hover:text-accent"
                  >
                    {entry.animeTitle}
                  </Link>
                  <p className="mt-0.5 truncate text-sm text-muted">
                    {entry.episodeTitle} · {timeAgo(entry.watchedAt)}
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <RouteLine current={episodeNumberOf(entry.episodeTitle)} progress={saved} className="max-w-72 flex-1" />
                    {saved && (
                      <span className="ml-auto shrink-0 text-xs font-medium text-muted tabular-nums max-sm:hidden">
                        {formatTime(saved.position)} / {formatTime(saved.duration)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-center gap-2 sm:flex-row sm:gap-4">
                  <Link
                    to={watchHref(entry.episodeId)}
                    aria-label={`Lanjut ${entry.animeTitle} ${entry.episodeTitle}`}
                    className="btn btn-sm btn-primary max-sm:size-9 max-sm:px-0"
                  >
                    <Play size={14} fill="currentColor" aria-hidden="true" />
                    <span className="max-sm:hidden">Lanjut</span>
                  </Link>
                  <button
                    onClick={() => removeHistory(entry.animeId)}
                    aria-label={`Hapus ${entry.animeTitle} dari riwayat`}
                    title="Hapus dari riwayat"
                    className="grid size-9 place-items-center rounded-lg text-faint transition-colors hover:bg-danger-soft hover:text-danger"
                  >
                    <X size={17} aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
