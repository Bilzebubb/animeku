import { useState } from "react";
import { Link } from "react-router";
import { BookOpen, History as HistoryIcon, Play, Trash2, X } from "lucide-react";
import { Poster } from "../components/anime/AnimeCard";
import { RouteLine, episodeNumberOf } from "../components/anime/Route";
import EmptyState from "../components/common/EmptyState";
import KindTabs, { useKindTab } from "../components/common/KindTabs";
import { timeAgo } from "../components/common/timeAgo";
import { formatTime } from "../components/common/ProgressBar";
import { mangaHref, readHref } from "../components/manga/MangaCard";
import { animeHref, watchHref } from "../services/api/ids";
import {
  clearHistory,
  clearReading,
  removeHistory,
  removeReading,
  useLibrary,
} from "../features/library/store";

const listClass = "mt-6 grid gap-3 xl:grid-cols-2 min-[2200px]:grid-cols-3";
const itemClass = "panel flex items-center gap-3 p-3 transition-colors hover:bg-raised/50 sm:gap-4 sm:pr-4";
const removeClass =
  "grid size-9 place-items-center rounded-lg text-faint transition-colors hover:bg-danger-soft hover:text-danger";
const resumeClass = "btn btn-sm btn-primary max-sm:size-9 max-sm:px-0";

function AnimeHistory() {
  const { history, progress } = useLibrary();
  if (history.length === 0) {
    return (
      <EmptyState icon={HistoryIcon} title="Belum ada riwayat anime" className="mt-6">
        Episode yang kamu tonton akan muncul di sini, lengkap dengan posisi terakhirnya.
      </EmptyState>
    );
  }
  return (
    <ul className={listClass}>
      {history.map((entry) => {
        const saved = progress[entry.episodeId];
        return (
          <li key={entry.animeId} className={itemClass}>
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
                className={resumeClass}
              >
                <Play size={14} fill="currentColor" aria-hidden="true" />
                <span className="max-sm:hidden">Lanjut</span>
              </Link>
              <button
                onClick={() => removeHistory(entry.animeId)}
                aria-label={`Hapus ${entry.animeTitle} dari riwayat`}
                title="Hapus dari riwayat"
                className={removeClass}
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function MangaHistory() {
  const { reading } = useLibrary();
  if (reading.length === 0) {
    return (
      <EmptyState icon={BookOpen} title="Belum ada riwayat komik" className="mt-6">
        Chapter yang kamu baca akan muncul di sini, lengkap dengan halaman terakhirnya.
      </EmptyState>
    );
  }
  return (
    <ul className={listClass}>
      {reading.map((entry) => (
        <li key={entry.mangaId} className={itemClass}>
          <Link to={mangaHref(entry.mangaId)} tabIndex={-1} aria-hidden="true" className="shrink-0">
            <Poster src={entry.posterUrl} title={entry.title} className="h-24 w-16 rounded-lg sm:w-[68px]" />
          </Link>
          <div className="min-w-0 flex-1">
            <Link
              to={mangaHref(entry.mangaId)}
              className="line-clamp-1 rounded text-base font-bold transition-colors hover:text-accent"
            >
              {entry.title}
            </Link>
            <p className="mt-0.5 truncate text-sm text-muted">
              {entry.chapterTitle} · {timeAgo(entry.readAt)}
            </p>
            {entry.page > 0 && <p className="mt-2.5 text-xs font-medium text-muted">Halaman {entry.page + 1}</p>}
          </div>
          <div className="flex shrink-0 flex-col items-center gap-2 sm:flex-row sm:gap-4">
            <Link
              to={readHref(entry.chapterId)}
              aria-label={`Lanjut ${entry.title} ${entry.chapterTitle}`}
              className={resumeClass}
            >
              <BookOpen size={14} aria-hidden="true" />
              <span className="max-sm:hidden">Lanjut</span>
            </Link>
            <button
              onClick={() => removeReading(entry.mangaId)}
              aria-label={`Hapus ${entry.title} dari riwayat`}
              title="Hapus dari riwayat"
              className={removeClass}
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function HistoryPage() {
  const { history, reading } = useLibrary();
  const [kind, setKind] = useKindTab();
  const [confirmingClear, setConfirmingClear] = useState(false);
  const hasItems = (kind === "anime" ? history : reading).length > 0;

  return (
    <div>
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">Riwayat</h1>
        {/* Aksi merusak dipisah dari daftar dan perlu konfirmasi; hanya untuk tab yang terbuka. */}
        {hasItems &&
          (confirmingClear ? (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted">Hapus semua riwayat {kind}?</span>
              <button
                onClick={() => {
                  if (kind === "anime") clearHistory();
                  else clearReading();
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
      <KindTabs
        value={kind}
        onChange={(next) => {
          setKind(next);
          setConfirmingClear(false);
        }}
      />
      {kind === "anime" ? <AnimeHistory /> : <MangaHistory />}
    </div>
  );
}
