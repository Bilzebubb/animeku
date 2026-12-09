import { Link } from "react-router";
import { Heart } from "lucide-react";
import AnimeCard from "../components/anime/AnimeCard";
import EmptyState from "../components/common/EmptyState";
import { useLibrary } from "../features/library/store";
import { useFavoriteUpdates } from "../features/library/useFavoriteUpdates";

export default function FavoritesPage() {
  const { favorites } = useLibrary();
  const updates = useFavoriteUpdates();
  // Anime dengan episode baru di depan.
  const sorted = [...favorites].sort((a, b) => (updates.get(b.animeId) ?? 0) - (updates.get(a.animeId) ?? 0));

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="page-title">Favorit</h1>
        {updates.size > 0 && (
          <span className="text-sm font-semibold text-accent tabular-nums">{updates.size} punya episode baru</span>
        )}
      </div>
      {favorites.length === 0 ? (
        <EmptyState icon={Heart} title="Belum ada favorit" className="mt-6">
          Tekan "Tambah ke Favorit" di halaman anime untuk dapat kabar episode baru.{" "}
          <Link to="/discover" className="font-semibold text-accent hover:text-accent-hover">
            Jelajahi anime
          </Link>
        </EmptyState>
      ) : (
        <div className="poster-grid mt-6">
          {sorted.map((favorite) => (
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
      )}
    </div>
  );
}
