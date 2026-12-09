import { Link } from "react-router";
import { Poster } from "../anime/AnimeCard";
import type { MangaSummary } from "../../types/manga";

export const mangaHref = (mangaId: string) => `/manga/${mangaId}`;
export const readHref = (chapterId: string) => `/read/${chapterId}`;

// Kartu poster manga; tipe (Manga/Manhwa/Manhua) sebagai label kecil di pojok, chapter terbaru di bawah judul.
export default function MangaCard({ manga, badge }: { manga: MangaSummary; badge?: string }) {
  const meta = [manga.latestChapter, manga.updated].filter(Boolean).join(" · ");
  return (
    <Link to={mangaHref(manga.id)} className="group block rounded-xl">
      <div className="relative">
        <Poster
          src={manga.posterUrl}
          title={manga.title}
          className="aspect-3/4 rounded-xl ring-1 ring-white/6 ring-inset transition-[transform,box-shadow] duration-200 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_12px_28px_rgb(0_0_0/0.5)]"
        />
        {manga.type && (
          <span className="absolute top-2 left-2 rounded-md bg-ground/90 px-1.5 text-xs leading-5.5 font-bold text-ink shadow-[0_2px_8px_rgb(0_0_0/0.45)]">
            {manga.type}
          </span>
        )}
        {badge && (
          <span className="absolute top-2 right-2 rounded-md bg-accent px-2 text-xs leading-[22px] font-bold text-on-accent shadow-[0_2px_8px_rgb(0_0_0/0.45)]">
            {badge}
          </span>
        )}
      </div>
      <h3 className="mt-2.5 line-clamp-2 text-[15px] leading-snug font-semibold text-ink transition-colors group-hover:text-accent">
        {manga.title}
      </h3>
      {meta && <p className="mt-1 truncate text-[13px] text-muted">{meta}</p>}
    </Link>
  );
}
