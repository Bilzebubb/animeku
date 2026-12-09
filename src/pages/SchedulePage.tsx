import { useState } from "react";
import { Link } from "react-router";
import { CalendarX, Heart } from "lucide-react";
import { dayColor, normalizeDay as normalize } from "../components/anime/dayColor";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import { useSchedule } from "../features/anime/useHome";
import { useLibrary, type HistoryEntry } from "../features/library/store";
import { useAnimeDetail } from "../features/anime/useAnimeDetail";
import { Poster } from "../components/anime/AnimeCard";
import { episodeLabel, episodeNumberOf } from "../components/anime/Route";

const DAYS = ["minggu", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"];

// Satu stasiun di jalur hari itu. Detail (poster, episode terbaru, skor) dimuat per baris lewat cache yang sama dengan halaman detail.
function ScheduleStop({
  animeId,
  title,
  color,
  isFavorite,
  watching,
}: {
  animeId: string;
  title: string;
  color: string;
  isFavorite: boolean;
  watching?: HistoryEntry;
}) {
  const { data, isPending } = useAnimeDetail(animeId);
  const latest = data?.episodes[0];
  const latestNumber = latest ? episodeNumberOf(latest.title) : null;
  const watchedNumber = watching ? episodeNumberOf(watching.episodeTitle) : null;
  // Sedang ditonton dan sumber sudah punya episode setelah yang terakhir ditonton.
  const hasNew = latestNumber !== null && watchedNumber !== null && latestNumber > watchedNumber;
  const meta = [
    latest && `Ep ${episodeLabel(latest.title)}`,
    data?.score && `Skor ${data.score}`,
    data?.genres.slice(0, 2).map((g) => g.title).join(", "),
  ].filter(Boolean);

  return (
    <li className="group/stop relative break-inside-avoid">
      {/* Jalur: garis berwarna hari itu yang menyambung antar stasiun. */}
      <span
        aria-hidden="true"
        className="absolute top-0 bottom-0 left-[22px] z-[1] w-1 group-first/stop:top-1/2 group-last/stop:bottom-1/2 sm:left-[26px]"
        style={{ background: color }}
      />
      <Link
        to={`/anime/${animeId}`}
        className="relative flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-raised sm:gap-4 sm:px-5"
      >
        <span
          aria-hidden="true"
          className={`relative z-[2] size-4 shrink-0 rounded-[5px] border-[3px] ${watching ? "ring-3 ring-accent/30" : ""}`}
          style={{ borderColor: color, background: watching ? color : "var(--color-panel)" }}
        />
        {isPending ? (
          <span className="skeleton h-16 w-12 shrink-0 rounded-md" aria-hidden="true" />
        ) : (
          <Poster src={data?.posterUrl ?? null} title={title} className="h-16 w-12 shrink-0 rounded-md" />
        )}
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-[15px] leading-snug font-semibold">{title}</span>
          {meta.length > 0 ? (
            <span className="mt-0.5 block truncate text-[13px] text-muted tabular-nums">{meta.join(" · ")}</span>
          ) : (
            isPending && <span className="skeleton mt-1.5 block h-3 w-32 rounded" aria-hidden="true" />
          )}
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          {hasNew ? (
            <span className="rounded-md border-2 border-dashed border-accent px-1.5 text-xs leading-5 font-bold text-accent">
              Ep {latestNumber} baru
            </span>
          ) : (
            watching && (
              <span className="text-xs font-semibold text-muted">Ditonton Ep {episodeLabel(watching.episodeTitle)}</span>
            )
          )}
          {isFavorite && <Heart size={14} className="text-accent" fill="currentColor" aria-label="Favorit" />}
        </span>
      </Link>
    </li>
  );
}

export default function SchedulePage() {
  const { data, isPending, isError, error, refetch } = useSchedule();
  const { favorites, history } = useLibrary();
  const favoriteIds = new Set(favorites.map((f) => f.animeId));
  const today = DAYS[new Date().getDay()];
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  // Mulai dari hari ini; hari tanpa nama standar ("Random") di akhir.
  const order = (day: string) => {
    const index = DAYS.indexOf(normalize(day));
    return index === -1 ? 99 : (index - DAYS.indexOf(today) + 7) % 7;
  };
  const days = [...(data ?? [])]
    .sort((a, b) => order(a.day) - order(b.day))
    .map((day) => ({
      ...day,
      anime: favoritesOnly ? day.anime.filter((anime) => favoriteIds.has(anime.id)) : day.anime,
    }));
  // Tanggal kemunculan berikutnya hari itu (hari ini = 0), mis. "Rabu, 9 Desember".
  const dateOf = (day: string) => {
    const offset = order(day);
    if (offset === 99) return null;
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return `${day}, ${date.toLocaleDateString("id-ID", { day: "numeric", month: "long" })}`;
  };
  const current = days.find((day) => day.day === selectedDay) ?? days[0];

  const currentColor = current ? (dayColor(current.day) ?? "var(--color-muted)") : undefined;

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="page-title">Jadwal rilis</h1>
        <button
          onClick={() => setFavoritesOnly((value) => !value)}
          aria-pressed={favoritesOnly}
          className="btn btn-sm btn-ghost aria-pressed:bg-accent-soft aria-pressed:text-accent"
        >
          <Heart size={15} aria-hidden="true" fill={favoritesOnly ? "currentColor" : "none"} />
          Favorit saja
        </button>
      </div>
      <p className="mt-1.5 text-[15px] text-muted">
        Episode baru tiap pekan, mulai dari hari ini. Stasiun terisi = anime yang sedang kamu tonton.
      </p>

      {isPending && (
        <div aria-hidden="true">
          <div className="mt-6 flex gap-2">
            {Array.from({ length: 7 }).map((_, index) => (
              <div key={index} className="skeleton h-9 w-20" />
            ))}
          </div>
          <div className="skeleton mt-4 h-72 rounded-2xl" />
        </div>
      )}
      {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}

      {current && (
        <>
          <div className="scroll-row mt-6">
            {days.map((day) => {
              const pressed = day.day === current.day;
              const color = dayColor(day.day);
              return (
                <button
                  key={day.day}
                  onClick={() => setSelectedDay(day.day)}
                  aria-pressed={pressed}
                  className="chip"
                  // Hari terpilih memakai warna jalurnya sendiri.
                  style={pressed && color ? { background: color, borderColor: color } : undefined}
                >
                  {!pressed && color && (
                    <span className="size-2.5 rounded-[3px]" style={{ background: color }} aria-hidden="true" />
                  )}
                  {normalize(day.day) === today ? `Hari ini · ${day.day}` : day.day}
                  <span className="text-xs font-bold tabular-nums opacity-70">{day.anime.length}</span>
                </button>
              );
            })}
          </div>

          <section aria-labelledby="day-heading" className="panel mt-4 overflow-hidden">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line px-4 py-3.5 sm:px-5">
              <h2 id="day-heading" className="flex items-center gap-2.5 text-lg font-bold">
                <span className="size-3 rounded-[4px]" style={{ background: currentColor }} aria-hidden="true" />
                {dateOf(current.day) ?? current.day}
              </h2>
              <span className="text-sm font-medium text-muted tabular-nums">{current.anime.length} judul</span>
            </div>
            {current.anime.length === 0 ? (
              <EmptyState
                icon={CalendarX}
                title={favoritesOnly ? "Tidak ada favorit hari ini" : "Tidak ada jadwal"}
                className="rounded-none border-0"
              >
                {favoritesOnly
                  ? `Tidak ada anime favoritmu yang rilis hari ${current.day}.`
                  : `Tidak ada jadwal rilis hari ${current.day}.`}
              </EmptyState>
            ) : (
              // Layar lebar: jalur dibagi ke beberapa kolom (dibaca dari atas ke bawah, lalu kolom berikutnya).
              <ol className="py-2 xl:columns-2 xl:gap-0 2xl:columns-3">
                {current.anime.map((anime) => (
                  <ScheduleStop
                    key={anime.id}
                    animeId={anime.id}
                    title={anime.title}
                    color={currentColor!}
                    isFavorite={favoriteIds.has(anime.id)}
                    watching={history.find((entry) => entry.animeId === anime.id)}
                  />
                ))}
              </ol>
            )}
          </section>
        </>
      )}
    </div>
  );
}
