import { Link } from "react-router";
import AnimeCard from "../components/anime/AnimeCard";
import { useLibrary } from "../features/library/store";

export default function FavoritesPage() {
  const { favorites } = useLibrary();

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
          {favorites.map((favorite) => (
            <AnimeCard
              key={favorite.animeId}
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
