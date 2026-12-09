import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { ImageOff } from "lucide-react";
import { animeHref } from "../../services/api/ids";
import type { AnimeSummary } from "../../types/anime";
import { dayColor } from "./dayColor";

// Penanda episode bergaya nomor stasiun: blok jalur "EP" + nomor.
export function EpisodeTag({ episode, className = "" }: { episode: number | string; className?: string }) {
  return (
    <span
      className={`inline-flex overflow-hidden rounded-md text-xs leading-[22px] font-bold shadow-[0_2px_8px_rgb(0_0_0/0.45)] ${className}`}
    >
      <span className="bg-ink px-1.5 text-ground">EP</span>
      <span className="bg-ground/90 px-1.5 text-ink tabular-nums">{episode}</span>
    </span>
  );
}

export function Poster({
  src,
  title,
  className = "",
}: {
  src: string | null;
  title: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-raised ${className}`}>
      {src && !failed ? (
        <img
          src={src}
          alt={`Poster ${title}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-faint">
          <ImageOff size={28} aria-label="Poster tidak tersedia" />
        </div>
      )}
    </div>
  );
}

// Kepala halaman detail: warna poster sendiri jadi latar. `flush` = menempel ke atas <main>.
export function PosterBackdrop({
  src,
  flush = true,
  children,
}: {
  src: string | null;
  flush?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`relative isolate -mx-4 px-4 pb-2 md:-mx-8 md:px-8 lg:-mx-10 lg:px-10 ${
        flush ? "-mt-5 pt-5 md:-mt-8 md:pt-8" : "pt-6"
      }`}
    >
      {src && (
        <div
          aria-hidden="true"
          className="absolute -inset-x-[100vw] inset-y-0 -z-10 [mask-image:linear-gradient(to_bottom,black_35%,transparent_95%)]"
        >
          <img
            src={src}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full scale-110 object-cover opacity-35 blur-3xl saturate-150"
          />
          <div className="absolute inset-0 bg-linear-to-b from-ground/30 via-ground/80 via-60% to-ground to-95%" />
        </div>
      )}
      {children}
    </div>
  );
}

export default function AnimeCard({ anime, badge }: { anime: AnimeSummary; badge?: string }) {
  const color = dayColor(anime.releaseDay);
  const meta = [anime.releaseDay, anime.latestReleaseDate].filter(Boolean).join(" · ");

  return (
    <Link to={animeHref(anime.id)} className="group block rounded-xl">
      <div className="relative">
        <Poster
          src={anime.posterUrl}
          title={anime.title}
          className="aspect-3/4 rounded-xl ring-1 ring-white/6 ring-inset transition-[transform,box-shadow] duration-200 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_12px_28px_rgb(0_0_0/0.5)]"
        />
        {anime.latestEpisode !== null && <EpisodeTag episode={anime.latestEpisode} className="absolute top-2 left-2" />}
        {badge && (
          <span className="absolute top-2 right-2 rounded-md bg-accent px-2 text-xs leading-[22px] font-bold text-on-accent shadow-[0_2px_8px_rgb(0_0_0/0.45)]">
            {badge}
          </span>
        )}
      </div>

      <h3 className="mt-2.5 line-clamp-2 text-[15px] leading-snug font-semibold text-ink transition-colors group-hover:text-accent">
        {anime.title}
      </h3>
      {meta && (
        <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted">
          {color && <span className="size-2 shrink-0 rounded-[3px]" style={{ background: color }} aria-hidden="true" />}
          {meta}
        </p>
      )}
    </Link>
  );
}
