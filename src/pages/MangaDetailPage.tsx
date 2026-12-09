import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { BookOpen, Heart } from "lucide-react";
import { Poster, PosterBackdrop } from "../components/anime/AnimeCard";
import EpisodeList from "../components/anime/EpisodeList";
import { chapterLabel } from "../components/anime/Route";
import ErrorState from "../components/common/ErrorState";
import { readHref } from "../components/manga/MangaCard";
import { markChaptersSeen, toggleMangaFavorite, useLibrary } from "../features/library/store";
import { haptic } from "../nativeFeel";
import { useMangaDetail } from "../features/manga/useManga";

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:gap-8" aria-hidden="true">
      <div className="skeleton aspect-3/4 w-40 shrink-0 sm:w-52" />
      <div className="flex-1 space-y-3 pt-2">
        <div className="skeleton h-8 w-2/3 rounded-lg" />
        <div className="skeleton h-4 w-1/3 rounded" />
        <div className="flex gap-3 pt-4">
          <div className="skeleton h-10 w-40" />
          <div className="skeleton h-10 w-36" />
        </div>
      </div>
    </div>
  );
}

export default function MangaDetailPage() {
  const { mangaId = "" } = useParams();
  const { data, isPending, isError, error, refetch } = useMangaDetail(mangaId);
  const library = useLibrary();
  // Membuka halaman manga favorit = chapter barunya sudah dilihat.
  useEffect(() => {
    if (data) markChaptersSeen(data.id, data.chapters.length);
  }, [data]);

  if (isPending) return <DetailSkeleton />;
  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  // Sumber mengurutkan chapter dari yang terbaru.
  const first = data.chapters[data.chapters.length - 1];
  const latest = data.chapters[0];
  const resume = library.reading.find((e) => e.mangaId === data.id);
  const primary = resume
    ? { id: resume.chapterId, label: `Lanjut Ch ${chapterLabel(resume.chapterTitle)}` }
    : first && { id: first.id, label: "Mulai baca" };
  const read = new Set(library.readChapterIds);
  const readCount = data.chapters.filter((c) => read.has(c.id)).length;
  const meta = [data.type, data.status, data.author].filter(Boolean);
  const isFavorite = library.mangaFavorites.some((e) => e.mangaId === data.id);

  return (
    <div>
      <PosterBackdrop src={data.posterUrl}>
        <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
          <Poster
            src={data.posterUrl}
            title={data.title}
            className="aspect-3/4 w-40 shrink-0 rounded-2xl shadow-[0_16px_40px_rgb(0_0_0/0.55)] ring-1 ring-white/8 ring-inset sm:w-52"
          />
          <div className="min-w-0 flex-1 sm:pt-2">
            <h1 className="text-[28px] leading-[1.1] font-bold tracking-[-0.01em] text-balance md:text-[34px]">
              {data.title}
            </h1>
            {data.altTitle && <p className="mt-1.5 text-[15px] text-muted">{data.altTitle}</p>}
            {meta.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-medium text-ink">
                {meta.map((item, index) => (
                  <span key={index} className="flex items-center gap-3">
                    {index > 0 && <span className="size-1 rounded-full bg-faint" aria-hidden="true" />}
                    {item}
                  </span>
                ))}
              </div>
            )}
            {data.readingDirection && <p className="mt-1.5 text-sm text-muted">Arah baca: {data.readingDirection}</p>}
            {data.genres.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Genre">
                {data.genres.map((genre) => (
                  <li key={genre} className="rounded-lg border border-line px-2.5 text-sm leading-7 text-muted">
                    {genre}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              {primary && (
                <Link to={readHref(primary.id)} className="btn btn-primary">
                  <BookOpen size={17} aria-hidden="true" /> {primary.label}
                </Link>
              )}
              {latest && latest.id !== primary?.id && (
                <Link to={readHref(latest.id)} className="btn btn-secondary">
                  Terbaru: Ch {chapterLabel(latest.title)}
                </Link>
              )}
              <button
                onClick={() => {
                  haptic();
                  toggleMangaFavorite({
                    mangaId: data.id,
                    title: data.title,
                    posterUrl: data.posterUrl,
                    seenChapterCount: data.chapters.length,
                    notifiedChapterCount: null,
                  });
                }}
                aria-pressed={isFavorite}
                className="btn btn-secondary aria-pressed:text-accent"
              >
                <Heart size={17} aria-hidden="true" fill={isFavorite ? "currentColor" : "none"} />
                {isFavorite ? "Favorit" : "Tambah ke Favorit"}
              </button>
            </div>
          </div>
        </div>
      </PosterBackdrop>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-12">
        {data.synopsis && (
          <section>
            <h2 className="section-title">Sinopsis</h2>
            <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-muted">{data.synopsis}</p>
          </section>
        )}
        <section className={data.synopsis ? "" : "lg:col-span-2"}>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="section-title">Daftar chapter</h2>
            {data.chapters.length > 0 && (
              <span className="text-sm font-medium text-muted tabular-nums">
                {readCount} dari {data.chapters.length} dibaca
              </span>
            )}
          </div>
          <div className="mt-4">
            {data.chapters.length === 0 ? (
              <p className="text-sm text-muted">Belum ada chapter.</p>
            ) : (
              <EpisodeList type="chapter" episodes={data.chapters} watched={read} currentId={resume?.chapterId ?? null} />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
