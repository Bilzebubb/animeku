import { queryOptions, useQuery } from "@tanstack/react-query";
import { getAnimeDetail } from "../../services/api/endpoints";

export const animeDetailQuery = (animeId: string) =>
  queryOptions({
    queryKey: ["anime", "detail", animeId],
    queryFn: ({ signal }) => getAnimeDetail(animeId, signal),
    staleTime: 10 * 60 * 1000,
  });

export function useAnimeDetail(animeId: string | null) {
  return useQuery({ ...animeDetailQuery(animeId ?? ""), enabled: animeId !== null });
}
