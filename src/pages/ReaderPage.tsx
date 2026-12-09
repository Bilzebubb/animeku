import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ImageOff, List } from "lucide-react";
import ErrorState from "../components/common/ErrorState";
import { mangaHref, readHref } from "../components/manga/MangaCard";
import { markChaptersSeen, recordRead, saveReadingPage, useLibrary } from "../features/library/store";
import { allowPinchZoom } from "../nativeFeel";
import { chapterQuery, useChapter, useMangaDetail } from "../features/manga/useManga";

// Satu halaman komik: tinggi minimum sampai gambarnya termuat supaya gambar malas di bawahnya tidak ikut termuat semua.
function Page({ src, index, onLoaded }: { src: string; index: number; onLoaded?: () => void }) {
  const [state, setState] = useState<"loading" | "done" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  if (state === "error") {
    return (
      <div className="flex aspect-2/3 flex-col items-center justify-center gap-3 bg-panel text-muted">
        <ImageOff size={28} aria-hidden="true" />
        <p className="text-sm">Halaman {index + 1} gagal dimuat.</p>
        <button
          onClick={() => {
            setState("loading");
            setAttempt((n) => n + 1);
          }}
          className="btn btn-sm btn-secondary"
        >
          Coba lagi
        </button>
      </div>
    );
  }
  return (
    <img
      key={attempt}
      src={src}
      alt={`Halaman ${index + 1}`}
      loading={index < 2 ? "eager" : "lazy"}
      referrerPolicy="no-referrer"
      onLoad={() => {
        setState("done");
        onLoaded?.();
      }}
      onError={() => setState("error")}
      className={`block w-full ${state === "loading" ? "skeleton min-h-[60vh] rounded-none" : ""}`}
    />
  );
}

export default function ReaderPage() {
  const { chapterId = "" } = useParams();
  const chapter = useChapter(chapterId);
  const detail = useMangaDetail(chapter.data?.mangaId ?? null);
  const pages = useRef<HTMLDivElement>(null);
  const savedPage = useLibrary().reading.find((e) => e.chapterId === chapterId)?.page ?? 0;

  // Halaman komik boleh diperbesar dua jari; halaman lain tidak.
  useEffect(allowPinchZoom, []);

  // Pindah chapter: mulai dari atas, atau dari halaman terakhir yang dilihat kalau chapter ini belum selesai.
  // Gambar di atasnya yang belum termuat bisa berubah tinggi; scroll anchoring browser menjaga posisinya.
  // savedPage sengaja bukan dependensi: hanya dipakai saat chapter dibuka, bukan setiap posisi disimpan.
  const ready = chapter.data !== undefined;
  useEffect(() => {
    const target = ready && savedPage > 0 ? pages.current?.children[savedPage] : null;
    if (target) target.scrollIntoView({ block: "start" });
    else document.querySelector("main")?.scrollTo({ top: 0 });
  }, [chapterId, ready]);

  // Catat halaman teratas di layar setiap berhenti menggulir; halaman terakhir = selesai, lain kali mulai dari atas.
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main || !chapter.data) return;
    let timer = 0;
    const onScroll = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const items = Array.from(pages.current?.children ?? []);
        const top = main.getBoundingClientRect().top + 80;
        const page = items.findIndex((item) => item.getBoundingClientRect().bottom > top);
        if (page >= 0) saveReadingPage(chapterId, page === items.length - 1 ? 0 : page);
      }, 800);
    };
    main.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      main.removeEventListener("scroll", onScroll);
    };
  }, [chapter.data, chapterId]);

  const manga = detail.data;
  const chapters = manga?.chapters ?? [];
  const index = chapters.findIndex((c) => c.id === chapterId);
  // Terbaru di depan: chapter sebelumnya ada di indeks berikutnya.
  const prev = index >= 0 ? chapters[index + 1] : undefined;
  const next = index > 0 ? chapters[index - 1] : undefined;
  const title = (index >= 0 ? chapters[index].title : null) ?? chapter.data?.title ?? "";

  useEffect(() => {
    if (!manga || !chapter.data) return;
    recordRead({ mangaId: manga.id, title: manga.title, posterUrl: manga.posterUrl, chapterId, chapterTitle: title });
    markChaptersSeen(manga.id, manga.chapters.length);
  }, [manga, chapter.data, chapterId, title]);

  // Dua pertiga chapter terbaca: muat data chapter berikutnya dan beberapa gambar pertamanya lebih dulu,
  // lalu begitu sampai paling bawah langsung pindah ke sana. Baru aktif setelah gambar terakhir termuat,
  // supaya chapter yang gambarnya belum muncul (halaman masih pendek) tidak langsung terlewati.
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const end = useRef<HTMLDivElement>(null);
  const [lastLoaded, setLastLoaded] = useState(false);
  useEffect(() => setLastLoaded(false), [chapterId]);
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main || !next) return;
    let prefetched = false;
    const onScroll = () => {
      if (prefetched || main.scrollTop < (main.scrollHeight - main.clientHeight) * 0.66) return;
      prefetched = true;
      void queryClient.fetchQuery(chapterQuery(next.id)).then((data) => {
        for (const src of data.images.slice(0, 3)) {
          const image = new Image();
          image.referrerPolicy = "no-referrer";
          image.src = src;
        }
      }, () => {});
    };
    main.addEventListener("scroll", onScroll, { passive: true });
    return () => main.removeEventListener("scroll", onScroll);
  }, [next, queryClient]);
  useEffect(() => {
    const sentinel = end.current;
    if (!sentinel || !next || !lastLoaded) return;
    const observer = new IntersectionObserver(([entry]) => {
      // Hanya kalau pembaca memang menggulir sampai sini (chapter satu-dua halaman yang muat di layar tidak dilompati).
      if (entry.isIntersecting && (document.querySelector("main")?.scrollTop ?? 0) > 0) navigate(readHref(next.id));
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [next, lastLoaded, navigate]);

  if (chapter.isPending) {
    return (
      <div className="mx-auto max-w-3xl space-y-3" aria-hidden="true">
        <div className="skeleton h-8 w-1/2 rounded-lg" />
        <div className="skeleton h-[70vh]" />
      </div>
    );
  }
  if (chapter.isError) return <ErrorState message={chapter.error.message} onRetry={() => chapter.refetch()} />;

  const nav = (
    <div className="flex items-center gap-2">
      {prev ? (
        <Link to={readHref(prev.id)} className="btn btn-sm btn-secondary">
          <ChevronLeft size={16} aria-hidden="true" /> Sebelumnya
        </Link>
      ) : (
        <span className="btn btn-sm btn-secondary pointer-events-none opacity-40" aria-hidden="true">
          <ChevronLeft size={16} /> Sebelumnya
        </span>
      )}
      {manga && (
        <Link to={mangaHref(manga.id)} className="btn btn-sm btn-ghost" aria-label="Daftar chapter" title="Daftar chapter">
          <List size={16} aria-hidden="true" />
        </Link>
      )}
      {next ? (
        <Link to={readHref(next.id)} className="btn btn-sm btn-secondary">
          Berikutnya <ChevronRight size={16} aria-hidden="true" />
        </Link>
      ) : (
        <span className="btn btn-sm btn-secondary pointer-events-none opacity-40" aria-hidden="true">
          Berikutnya <ChevronRight size={16} />
        </span>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          {manga && (
            <Link to={mangaHref(manga.id)} className="link-quiet">
              {manga.title}
            </Link>
          )}
          <h1 className="page-title mt-1">{title}</h1>
        </div>
        {nav}
      </header>

      {/* Tanpa celah antar gambar: halaman webtoon menyambung. */}
      <div ref={pages} className="-mx-4 mt-5 md:mx-0" key={chapterId}>
        {chapter.data.images.map((src, i) => (
          <Page
            key={src}
            src={src}
            index={i}
            onLoaded={i === chapter.data.images.length - 1 ? () => setLastLoaded(true) : undefined}
          />
        ))}
      </div>

      <footer className="mt-8 flex flex-col items-center gap-4">
        {next ? (
          <Link to={readHref(next.id)} className="btn btn-primary w-full justify-center sm:w-auto">
            Lanjut ke {next.title} <ChevronRight size={17} aria-hidden="true" />
          </Link>
        ) : (
          manga && index === 0 && <p className="text-sm text-muted">Ini chapter terbaru.</p>
        )}
        {nav}
        {/* Sampai sini = chapter selesai: lanjut otomatis ke chapter berikutnya. */}
        {next && (
          <div ref={end} className="pb-2 text-center text-sm text-muted">
            Terus gulir untuk lanjut ke {next.title}
          </div>
        )}
      </footer>
    </div>
  );
}
