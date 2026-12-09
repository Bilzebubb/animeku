import { useQuery } from "@tanstack/react-query";
import { getAnimeByGenre, getGenres } from "../../services/api/endpoints";

export function useGenres() {
  return useQuery({
    queryKey: ["genres"],
    queryFn: ({ signal }) => getGenres(signal),
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useGenreAnime(genreId: string, page: number) {
  return useQuery({
    queryKey: ["anime", "genre", genreId, page],
    queryFn: ({ signal }) => getAnimeByGenre(genreId, page, signal),
    // Halaman sebelumnya tetap tampil selama memuat, tapi jangan anime dari genre lain.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === genreId ? previous : undefined,
    staleTime: 10 * 60 * 1000,
  });
}
