import { useSearchParams, useParams } from "react-router";
import AnimeCard from "../components/anime/AnimeCard";
import PagedAnimeGrid from "../components/anime/PagedAnimeGrid";
import { useGenreAnime, useGenres } from "../features/anime/useGenres";

export default function GenrePage() {
  const { genreId = "" } = useParams();
  // Halaman disimpan di URL supaya posisi tetap saat kembali dari detail anime.
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const anime = useGenreAnime(genreId, page);
  const { data: genres } = useGenres();
  const title = genres?.find((genre) => genre.id === genreId)?.title ?? genreId;

  return (
    <div>
      <h1 className="page-title">
        <span className="text-muted">Genre</span> {title}
      </h1>
      <PagedAnimeGrid
        query={anime}
        page={page}
        onPageChange={(next) => setParams(next > 1 ? { page: String(next) } : {})}
        renderItem={(item) => <AnimeCard anime={item} />}
      />
    </div>
  );
}
