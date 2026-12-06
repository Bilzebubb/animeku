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

  // Mulai dari hari ini; hari tanpa nama standar ("Random") di akhir.
  const order = (day: string) => {
    const index = DAYS.indexOf(normalize(day));
    return index === -1 ? 99 : (index - DAYS.indexOf(today) + 7) % 7;
  };
  const days = [...(data ?? [])].sort((a, b) => order(a.day) - order(b.day));

  return (
    <div>
      <h1 className="text-2xl font-semibold">Release Schedule</h1>
      <p className="mt-1 text-sm text-zinc-400">
        Jadwal rilis episode baru tiap pekan. Ikon{" "}
        <Heart size={12} className="inline text-rose-300" fill="currentColor" aria-hidden="true" />{" "}
        menandai favoritmu.
      </p>

      {isPending && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-48 animate-pulse rounded-xl bg-zinc-900" />
          ))}
        </div>
      )}
      {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}

      {data && (
        <div className="mt-6 grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {days.map((day) => {
            const isToday = normalize(day.day) === today;
            return (
              <section
                key={day.day}
                aria-labelledby={`day-${day.day}`}
                className={`rounded-xl p-4 ${
                  isToday ? "bg-violet-500/10 ring-1 ring-violet-500/40" : "bg-zinc-900"
                }`}
              >
                <h2 id={`day-${day.day}`} className="flex items-center gap-2 font-semibold">
                  {day.day}
                  {isToday && (
                    <span className="rounded-md bg-violet-600 px-1.5 py-0.5 text-xs font-medium text-white">
                      Hari ini
                    </span>
                  )}
                  <span className="ml-auto text-xs font-normal text-zinc-500">
                    {day.anime.length} anime
                  </span>
                </h2>
                <ul className="mt-3 space-y-1">
                  {day.anime.map((anime) => (
                    <li key={anime.id}>
                      <Link
                        to={`/anime/${anime.id}`}
                        className="flex items-center gap-2 rounded-md px-2 py-1 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-violet-400"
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
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
