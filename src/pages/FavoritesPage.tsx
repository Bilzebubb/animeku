import { Link } from "react-router";
import { BookOpen, Heart } from "lucide-react";
import AnimeCard from "../components/anime/AnimeCard";
import EmptyState from "../components/common/EmptyState";
import KindTabs, { useKindTab } from "../components/common/KindTabs";
import MangaCard from "../components/manga/MangaCard";
import { useLibrary } from "../features/library/store";
import { useFavoriteUpdates } from "../features/library/useFavoriteUpdates";
import { useMangaFavoriteUpdates } from "../features/manga/useMangaFavoriteUpdates";

// Yang punya episode/chapter baru di depan.
const newFirst = <T,>(items: T[], updates: Map<string, number>, id: (item: T) => string) =>
  [...items].sort((a, b) => (updates.get(id(b)) ?? 0) - (updates.get(id(a)) ?? 0));

const badgeOf = (updates: Map<string, number>, id: string) =>
  updates.has(id) ? `+${updates.get(id)} baru` : undefined;

export default function FavoritesPage() {
  const { favorites, mangaFavorites } = useLibrary();
  const updates = useFavoriteUpdates();
  const mangaUpdates = useMangaFavoriteUpdates();
  const [kind, setKind] = useKindTab();

  return (
    <div>
      <div className="flex min-h-10 items-center">
        <h1 className="page-title">Favorit</h1>
      </div>
      <KindTabs value={kind} onChange={setKind} badges={{ anime: updates.size, komik: mangaUpdates.size }} />

      {kind === "anime" &&
        (favorites.length === 0 ? (
          <EmptyState icon={Heart} title="Belum ada anime favorit" className="mt-6">
            Tekan "Tambah ke Favorit" di halaman anime untuk dapat kabar episode baru.{" "}
            <Link to="/" className="font-semibold text-accent hover:text-accent-hover">
              Jelajahi anime
            </Link>
          </EmptyState>
        ) : (
          <div className="poster-grid mt-6">
            {newFirst(favorites, updates, (f) => f.animeId).map((favorite) => (
              <AnimeCard
                key={favorite.animeId}
                badge={badgeOf(updates, favorite.animeId)}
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
        ))}

      {kind === "komik" &&
        (mangaFavorites.length === 0 ? (
          <EmptyState icon={BookOpen} title="Belum ada komik favorit" className="mt-6">
            Tekan "Tambah ke Favorit" di halaman komik untuk dapat kabar chapter baru.{" "}
            <Link to="/manga" className="font-semibold text-accent hover:text-accent-hover">
              Jelajahi komik
            </Link>
          </EmptyState>
        ) : (
          <div className="poster-grid mt-6">
            {newFirst(mangaFavorites, mangaUpdates, (f) => f.mangaId).map((favorite) => (
              <MangaCard
                key={favorite.mangaId}
                badge={badgeOf(mangaUpdates, favorite.mangaId)}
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
        ))}
    </div>
  );
}
