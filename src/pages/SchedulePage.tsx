import { useState } from "react";
import { Link } from "react-router";
import { Heart } from "lucide-react";
import ErrorState from "../components/common/ErrorState";
import { useSchedule } from "../features/anime/useHome";
import { useLibrary } from "../features/library/store";

const DAYS = ["minggu", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"];
// Sumber kadang menulis "Jum'at".
const normalize = (day: string) => day.toLowerCase().replace(/[^a-z]/g, "");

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

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Release Schedule</h1>
      <p className="mt-1 text-sm text-zinc-400">
        Jadwal rilis episode baru tiap pekan. Ikon{" "}
        <Heart size={12} className="inline text-rose-300" fill="currentColor" aria-hidden="true" />{" "}
        menandai favoritmu.
      </p>

      {isPending && <div className="mt-6 h-64 animate-pulse rounded-xl bg-zinc-900" aria-hidden="true" />}
      {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}

      {current && (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {days.map((day) => (
              <button
                key={day.day}
                onClick={() => setSelectedDay(day.day)}
                aria-pressed={day.day === current.day}
                className="rounded-lg bg-zinc-800 px-3 py-1.5 text-sm hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-violet-400 aria-pressed:bg-violet-600 aria-pressed:text-white"
              >
                {normalize(day.day) === today ? `Hari ini (${day.day})` : day.day}
                <span className="ml-1.5 text-xs opacity-70">{day.anime.length}</span>
              </button>
            ))}
            <button
              onClick={() => setFavoritesOnly((value) => !value)}
              aria-pressed={favoritesOnly}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-violet-400 aria-pressed:text-rose-300"
            >
              <Heart size={14} aria-hidden="true" fill={favoritesOnly ? "currentColor" : "none"} />
              Favorit saja
            </button>
          </div>

          <section aria-label={`Jadwal ${current.day}`} className="mt-4 rounded-xl bg-zinc-900 p-2">
            {current.anime.length === 0 ? (
              <p className="p-2 text-sm text-zinc-400">
                {favoritesOnly
                  ? `Tidak ada anime favoritmu yang rilis hari ${current.day}.`
                  : `Tidak ada jadwal rilis hari ${current.day}.`}
              </p>
            ) : (
              <ul className="space-y-1">
                {current.anime.map((anime) => (
                  <li key={anime.id}>
                    <Link
                      to={`/anime/${anime.id}`}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-violet-400"
                    >
                      <span className="line-clamp-1">{anime.title}</span>
                      {favoriteIds.has(anime.id) && (
                        <Heart
                          size={12}
                          className="ml-auto shrink-0 text-rose-300"
                          fill="currentColor"
                          aria-label="Favorit"
                        />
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
