import { useState } from "react";
import { Link } from "react-router";
import { ImageOff } from "lucide-react";
import type { AnimeSummary } from "../../types/anime";

export default function AnimeCard({ anime, badge }: { anime: AnimeSummary; badge?: string }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Link
      to={`/anime/${anime.id}`}
      className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
    >
      <div className="relative aspect-3/4 overflow-hidden rounded-xl bg-zinc-800">
        {anime.posterUrl && !imageFailed ? (
          <img
            src={anime.posterUrl}
            alt={`Poster ${anime.title}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-zinc-500">
            <ImageOff size={32} aria-label="Poster tidak tersedia" />
          </div>
        )}

        {anime.latestEpisode !== null && (
          <span className="absolute left-2 top-2 rounded-md bg-violet-600/90 px-2 py-0.5 text-xs font-medium text-white">
            Eps {anime.latestEpisode}
          </span>
        )}
        {badge && (
          <span className="absolute right-2 top-2 rounded-md bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white">
            {badge}
          </span>
        )}
      </div>

      <h3 className="mt-2 line-clamp-2 text-sm font-medium text-zinc-100 group-hover:text-violet-300">
        {anime.title}
      </h3>
      {(anime.releaseDay || anime.latestReleaseDate) && (
        <p className="mt-1 text-xs text-zinc-400">
          {[anime.releaseDay, anime.latestReleaseDate]
            .filter(Boolean)
            .join(" • ")}
        </p>
      )}
    </Link>
  );
}
