import { Link } from "react-router";
import AnimeCard from "../components/anime/AnimeCard";
import { useLibrary } from "../features/library/store";
import { useFavoriteUpdates } from "../features/library/useFavoriteUpdates";

export default function FavoritesPage() {
  const { favorites } = useLibrary();
  const updates = useFavoriteUpdates();
  // Anime dengan episode baru di depan.
  const sorted = [...favorites].sort((a, b) => (updates.get(b.animeId) ?? 0) - (updates.get(a.animeId) ?? 0));

  return (
    <div>
      <h1 className="text-2xl font-semibold">Favorites</h1>
      {favorites.length === 0 ? (
        <p className="mt-2 text-sm text-zinc-400">
          Belum ada favorit. Tekan "Tambah ke Favorit" di halaman anime, atau{" "}
          <Link to="/discover" className="text-violet-300 underline hover:text-violet-200">
            cari anime
          </Link>
          .
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4">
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
