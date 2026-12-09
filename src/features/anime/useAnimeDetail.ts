import { queryOptions, useQuery } from "@tanstack/react-query";
import { getAnimeDetail, getRelatedAnime } from "../../services/api/endpoints";

export const animeDetailQuery = (animeId: string) =>
  queryOptions({
    queryKey: ["anime", "detail", animeId],
    queryFn: ({ signal }) => getAnimeDetail(animeId, signal),
    staleTime: 10 * 60 * 1000,
  });

export function useAnimeDetail(animeId: string | null) {
  return useQuery({ ...animeDetailQuery(animeId ?? ""), enabled: animeId !== null });
}

// Anime terkait dari pencarian judul; gagal dimuat → bagian ini tidak ditampilkan.
export function useRelatedAnime(title: string, animeId: string) {
  return useQuery({
    queryKey: ["anime", "related", animeId],
    queryFn: ({ signal }) => getRelatedAnime(title, animeId, signal),
    staleTime: 10 * 60 * 1000,
  });
}
