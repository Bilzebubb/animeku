import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowDownUp, Check } from "lucide-react";
import { setChaptersRead, setEpisodesWatched } from "../../features/library/store";
import type { EpisodeLink } from "../../types/anime";
import { chapterLabel, chapterNumberOf, episodeLabel, episodeNumberOf } from "./Route";
import { haptic } from "../../nativeFeel";

const RANGE_SIZE = 50;

// Daftar yang sama dipakai untuk episode anime dan chapter manga.
const KINDS = {
  episode: {
    unit: "episode",
    done: "ditonton",
    href: (id: string) => `/watch/${id}`,
    numberOf: episodeNumberOf,
    labelOf: episodeLabel,
    mark: setEpisodesWatched,
  },
  chapter: {
    unit: "chapter",
    done: "dibaca",
    href: (id: string) => `/read/${id}`,
    numberOf: chapterNumberOf,
    labelOf: chapterLabel,
    mark: setChaptersRead,
  },
};
type Kind = (typeof KINDS)[keyof typeof KINDS];

const menuButtonClass =
  "w-full rounded-[10px] px-4 py-3 text-left text-[15px] font-medium transition-colors hover:bg-raised";

// Menu tandai ditonton untuk satu episode. `upTo` = episode ini dan semua sebelumnya (urut nomor).
function EpisodeMenu({
  episode,
  upTo,
  isWatched,
  kind,
  onClose,
}: {
  episode: EpisodeLink;
  upTo: EpisodeLink[];
  isWatched: boolean;
  kind: Kind;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  const mark = (episodes: EpisodeLink[], watched: boolean) => {
    kind.mark(episodes.map((e) => e.id), watched);
    dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      // Klik di luar kotak (backdrop) menutup menu.
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-label={`Menu ${episode.title}`}
      className="m-auto w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-line-strong bg-panel p-2 text-ink shadow-[0_24px_60px_rgb(0_0_0/0.6)] backdrop:bg-black/70"
    >
      <p className="px-4 pt-3 pb-2 text-base font-bold">{episode.title}</p>
      <button onClick={() => mark([episode], !isWatched)} className={menuButtonClass}>
        {isWatched ? `Tandai belum ${kind.done}` : `Tandai sudah ${kind.done}`}
      </button>
      {upTo.length > 1 && (
        <button onClick={() => mark(upTo, true)} className={menuButtonClass}>
          Tandai sudah {kind.done} sampai {kind.unit} ini ({upTo.length} {kind.unit})
        </button>
      )}
      <button onClick={() => dialog.current?.close()} className={`${menuButtonClass} text-muted`}>
        Batal
      </button>
    </dialog>
  );
}

// Daftar episode sebagai penanda stasiun, dibagi per 50 (urut dari episode pertama), bisa dibalik urutannya.
// Tangga status dibaca dari bentuk: kosong = belum, terisi = sudah ditonton, bercincin = sedang/terakhir ditonton.
export default function EpisodeList({
  episodes,
  watched,
  currentId = null,
  type = "episode",
}: {
  episodes: EpisodeLink[];
  watched: Set<string>;
  currentId?: string | null;
  type?: keyof typeof KINDS;
}) {
  const kind = KINDS[type];
  const { numberOf, labelOf } = kind;
  const [newestFirst, setNewestFirst] = useState(true);
  // Sumber kadang menyelipkan episode di tempat yang salah: urutkan menurut nomor kalau semua episode bernomor.
  const sourceOrder = [...episodes].reverse();
  const oldestFirst = episodes.every((episode) => numberOf(episode.title) !== null)
    ? sourceOrder.sort((a, b) => numberOf(a.title)! - numberOf(b.title)!)
    : sourceOrder;
  const ranges = Array.from({ length: Math.ceil(oldestFirst.length / RANGE_SIZE) }, (_, index) =>
    oldestFirst.slice(index * RANGE_SIZE, (index + 1) * RANGE_SIZE),
  );
  // null = rentang episode sekarang, atau rentang terakhir (episode terbaru), juga setelah episode baru menambah rentang.
  const [chosenRange, setRangeIndex] = useState<number | null>(null);
  // Episode yang menunya terbuka (tahan di HP / klik kanan di desktop).
  const [menuFor, setMenuFor] = useState<EpisodeLink | null>(null);
  const currentRange = ranges.findIndex((range) => range.some((e) => e.id === currentId));
  const rangeIndex = chosenRange ?? (currentRange === -1 ? ranges.length - 1 : currentRange);
  const range = ranges[rangeIndex] ?? [];
  const shown = newestFirst ? [...range].reverse() : range;
  const label = (items: EpisodeLink[], index: number) => {
    const first = numberOf(items[0].title) ?? index * RANGE_SIZE + 1;
    const last = numberOf(items[items.length - 1].title) ?? index * RANGE_SIZE + items.length;
    return first === last ? `${first}` : `${first}–${last}`;
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {ranges.length > 1 &&
          ranges.map((items, index) => (
            <button
              key={index}
              onClick={() => setRangeIndex(index)}
              aria-pressed={index === rangeIndex}
              className="chip tabular-nums"
            >
              {label(items, index)}
            </button>
          ))}
        <button onClick={() => setNewestFirst((value) => !value)} className="btn btn-sm btn-ghost ml-auto">
          <ArrowDownUp size={15} aria-hidden="true" />
          {newestFirst ? "Terbaru dulu" : "Terlama dulu"}
        </button>
      </div>
      <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-2">
        {shown.map((episode) => {
          const isWatched = watched.has(episode.id);
          const isCurrent = episode.id === currentId;
          return (
            <li key={episode.id}>
              <Link
                to={kind.href(episode.id)}
                title={episode.title}
                aria-label={`${episode.title}${isWatched ? `, sudah ${kind.done}` : ""}`}
                aria-current={isCurrent ? "page" : undefined}
                onContextMenu={(e) => {
                  e.preventDefault();
                  haptic();
                  setMenuFor(episode);
                }}
                className={`relative flex h-12 items-center justify-center rounded-[10px] px-2 text-base font-bold tabular-nums transition-colors duration-150 select-none [-webkit-touch-callout:none] ${
                  isCurrent
                    ? "border-2 border-accent bg-ground text-ink ring-3 ring-accent/25"
                    : isWatched
                      ? "bg-accent-soft text-accent hover:bg-accent/25"
                      : "border border-line bg-panel text-ink hover:border-line-strong hover:bg-raised"
                }`}
              >
                <span className="truncate">{labelOf(episode.title)}</span>
                {isWatched && !isCurrent && (
                  <Check size={12} strokeWidth={3} className="absolute top-1 right-1" aria-hidden="true" />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[13px] text-faint">Tahan (atau klik kanan) {kind.unit} untuk menandai sudah {kind.done}.</p>
      {menuFor && (
        <EpisodeMenu
          episode={menuFor}
          upTo={oldestFirst.slice(0, oldestFirst.indexOf(menuFor) + 1)}
          isWatched={watched.has(menuFor.id)}
          kind={kind}
          onClose={() => setMenuFor(null)}
        />
      )}
    </>
  );
}
