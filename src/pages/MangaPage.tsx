import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { BookOpen, ChevronRight, X } from "lucide-react";
import { Poster } from "../components/anime/AnimeCard";
import PagedAnimeGrid, { GridSkeleton } from "../components/anime/PagedAnimeGrid";
import ErrorState from "../components/common/ErrorState";
import SearchBar from "../components/common/SearchBar";
import { timeAgo } from "../components/common/timeAgo";
import MangaCard, { mangaHref, readHref } from "../components/manga/MangaCard";
import { removeReading, useLibrary } from "../features/library/store";
import { continueClass } from "../components/common/continueClass";
import { useMangaList, useMangaSearch } from "../features/manga/useManga";
import type { MangaListKind } from "../services/api/komiku";

const LISTS: { kind: MangaListKind; label: string }[] = [
  { kind: "latest", label: "Terbaru" },
  { kind: "popular", label: "Populer" },
  { kind: "manhwa", label: "Manhwa" },
  { kind: "manhua", label: "Manhua" },
];

function ContinueReading() {
  const { reading } = useLibrary();
  if (reading.length === 0) return null;
  return (
    <section aria-labelledby="reading-heading">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="reading-heading" className="section-title">
          Lanjut baca
        </h2>
        <Link to="/history?tab=komik" className="link-quiet">
          Riwayat <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </div>
      {/* Sama dengan "Lanjutkan menonton": ponsel 1, layar sedang 2, desktop 3; sisanya lewat Riwayat. */}
      <ul className="mt-4 grid gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
        {reading.slice(0, 3).map((entry, index) => (
          <li key={entry.mangaId} className={`panel flex items-center gap-3 p-2.5 pr-3 ${continueClass(index)}`}>
            <Link to={mangaHref(entry.mangaId)} tabIndex={-1} aria-hidden="true" className="shrink-0">
              <Poster src={entry.posterUrl} title={entry.title} className="h-20 w-14 rounded-lg" />
            </Link>
            <div className="min-w-0 flex-1">
              <Link
                to={mangaHref(entry.mangaId)}
                className="line-clamp-1 rounded font-bold transition-colors hover:text-accent"
              >
                {entry.title}
              </Link>
              <p className="mt-0.5 truncate text-sm text-muted">
                {entry.chapterTitle} · {timeAgo(entry.readAt)}
              </p>
              <Link to={readHref(entry.chapterId)} className="btn btn-sm btn-primary mt-2">
                <BookOpen size={14} aria-hidden="true" /> Lanjut
              </Link>
            </div>
            <button
              onClick={() => removeReading(entry.mangaId)}
              aria-label={`Hapus ${entry.title} dari daftar baca`}
              title="Hapus dari daftar baca"
              className="grid size-8 shrink-0 place-items-center self-start rounded-lg text-faint transition-colors hover:bg-danger-soft hover:text-danger"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SearchResults({ query, onClear }: { query: string; onClear: () => void }) {
  const { data, isFetching, isError, error, refetch } = useMangaSearch(query);
  return (
    <section>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="section-title">Hasil untuk "{query}"</h2>
        <button onClick={onClear} className="link-quiet">
          <X size={16} aria-hidden="true" /> Tutup
        </button>
      </div>
      {isFetching && !data && <GridSkeleton count={6} className="mt-4" />}
      {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}
      {data && (
        <>
          <p className="mt-1 text-sm font-medium text-muted" role="status">
            {data.length === 0 ? "Tidak ada yang cocok. Coba kata kunci lain." : `${data.length} hasil`}
          </p>
          {data.length > 0 && (
            <div className="poster-grid mt-4" aria-busy={isFetching}>
              {data.map((manga) => (
                <MangaCard key={manga.id} manga={manga} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Browse() {
  const [kind, setKind] = useState<MangaListKind>("latest");
  const [page, setPage] = useState(1);
  const list = useMangaList(kind, page);
  return (
    <section aria-labelledby="browse-heading">
      <h2 id="browse-heading" className="section-title">
        Jelajahi
      </h2>
      <div className="scroll-row mt-4" role="group" aria-label="Daftar komik">
        {LISTS.map((item) => (
          <button
            key={item.kind}
            onClick={() => {
              setKind(item.kind);
              setPage(1);
            }}
            aria-pressed={item.kind === kind}
            className="chip"
          >
            {item.label}
          </button>
        ))}
      </div>
      <PagedAnimeGrid
        query={list}
        page={page}
        onPageChange={setPage}
        renderItem={(manga) => <MangaCard manga={manga} />}
        emptyTitle="Tidak ada komik yang ditemukan."
      />
    </section>
  );
}

export default function MangaPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q")?.trim() ?? "";

  return (
    <div className="space-y-12">
      <div>
        <h1 className="page-title">Komik</h1>
        <p className="mt-1.5 mb-5 text-[15px] text-muted">Manga, manhwa, dan manhua bahasa Indonesia dari Komiku.</p>
        <SearchBar
          query={query}
          onSearch={(value) => setParams(value ? { q: value } : {})}
          label="Cari judul komik"
          placeholder="Cari komik, mis. One Piece"
        />
      </div>
      {query ? (
        <SearchResults query={query} onClear={() => setParams({})} />
      ) : (
        <>
          <ContinueReading />
          <Browse />
        </>
      )}
    </div>
  );
}
