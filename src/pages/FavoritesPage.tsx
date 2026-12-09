import { Link } from "react-router";
import { Heart } from "lucide-react";
import AnimeCard from "../components/anime/AnimeCard";
import EmptyState from "../components/common/EmptyState";
import MangaCard from "../components/manga/MangaCard";
import { useLibrary } from "../features/library/store";
import { useFavoriteUpdates } from "../features/library/useFavoriteUpdates";
import { useMangaFavoriteUpdates } from "../features/manga/useMangaFavoriteUpdates";

const newFirst = <T,>(items: T[], updates: Map<string, number>, id: (item: T) => string) =>
  [...items].sort((a, b) => (updates.get(id(b)) ?? 0) - (updates.get(id(a)) ?? 0));

export default function FavoritesPage() {
  const { favorites, mangaFavorites } = useLibrary();
  const updates = useFavoriteUpdates();
  const mangaUpdates = useMangaFavoriteUpdates();
  const newCount = updates.size + mangaUpdates.size;
  // Kalau dua-duanya ada, beri judul per bagian.
  const both = favorites.length > 0 && mangaFavorites.length > 0;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="page-title">Favorit</h1>
        {newCount > 0 && <span className="text-sm font-semibold text-accent tabular-nums">{newCount} punya yang baru</span>}
      </div>
      {favorites.length === 0 && mangaFavorites.length === 0 && (
        <EmptyState icon={Heart} title="Belum ada favorit" className="mt-6">
          Tekan "Tambah ke Favorit" di halaman anime atau manga untuk dapat kabar episode dan chapter baru.{" "}
          <Link to="/" className="font-semibold text-accent hover:text-accent-hover">
            Jelajahi anime
          </Link>
        </EmptyState>
      )}
      {favorites.length > 0 && (
        <section className="mt-6">
          {both && <h2 className="section-title mb-4">Anime</h2>}
          <div className="poster-grid">
            {newFirst(favorites, updates, (f) => f.animeId).map((favorite) => (
              <AnimeCard
                key={favorite.animeId}
                badge={updates.has(favorite.animeId) ? `+${updates.get(favorite.animeId)} baru` : undefined}
                anime={{
                  id: favorite.animeId,
                  title: favorite.title,
                  posterUrl: favorite.posterUrl,
                  latestEpisode: null,
                  releaseDay: null,
                  latestReleaseDate: null,
                }}
              />
            ))}
          </div>
        </section>
      )}
      {mangaFavorites.length > 0 && (
        <section className={both ? "mt-12" : "mt-6"}>
          {both && <h2 className="section-title mb-4">Manga</h2>}
          <div className="poster-grid">
            {newFirst(mangaFavorites, mangaUpdates, (f) => f.mangaId).map((favorite) => (
              <MangaCard
                key={favorite.mangaId}
                badge={mangaUpdates.has(favorite.mangaId) ? `+${mangaUpdates.get(favorite.mangaId)} baru` : undefined}
                manga={{
                  id: favorite.mangaId,
                  title: favorite.title,
                  posterUrl: favorite.posterUrl,
                  type: null,
                  latestChapter: null,
                  updated: null,
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
