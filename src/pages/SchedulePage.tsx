import { useState } from "react";
import { Link } from "react-router";
import { CalendarX, Heart } from "lucide-react";
import { dayColor, normalizeDay as normalize } from "../components/anime/dayColor";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import { useSchedule } from "../features/anime/useHome";
import { useLibrary } from "../features/library/store";

const DAYS = ["minggu", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"];

export default function SchedulePage() {
  const { data, isPending, isError, error, refetch } = useSchedule();
  const { favorites } = useLibrary();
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
  const current = days.find((day) => day.day === selectedDay) ?? days[0];

  const currentColor = current ? (dayColor(current.day) ?? "var(--color-muted)") : undefined;

  return (
    <div className="max-w-4xl">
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
        Episode baru tiap pekan, mulai dari hari ini. Ikon{" "}
        <Heart size={13} className="inline align-[-2px] text-accent" fill="currentColor" aria-hidden="true" /> menandai
        favoritmu.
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

          <section aria-label={`Jadwal ${current.day}`} className="mt-4">
            {current.anime.length === 0 ? (
              <EmptyState icon={CalendarX} title={favoritesOnly ? "Tidak ada favorit hari ini" : "Tidak ada jadwal"}>
                {favoritesOnly
                  ? `Tidak ada anime favoritmu yang rilis hari ${current.day}.`
                  : `Tidak ada jadwal rilis hari ${current.day}.`}
              </EmptyState>
            ) : (
              <ul className="grid overflow-hidden rounded-2xl border border-line bg-panel sm:grid-cols-2">
                {current.anime.map((anime) => (
                  <li key={anime.id} className="-mb-px border-b border-line sm:odd:border-r">
                    <Link
                      to={`/anime/${anime.id}`}
                      className="flex h-full items-center gap-3 px-4 py-3.5 text-[15px] font-medium transition-colors hover:bg-raised"
                    >
                      <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: currentColor }} aria-hidden="true" />
                      <span className="line-clamp-2">{anime.title}</span>
                      {favoriteIds.has(anime.id) && (
                        <Heart size={14} className="ml-auto shrink-0 text-accent" fill="currentColor" aria-label="Favorit" />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
