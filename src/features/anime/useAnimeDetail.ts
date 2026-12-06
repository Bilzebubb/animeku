import { useQuery } from "@tanstack/react-query";
import { getAnimeDetail } from "../../services/api/endpoints";

export function useAnimeDetail(animeId: string | null) {
  return useQuery({
    queryKey: ["anime", "detail", animeId],
    queryFn: ({ signal }) => getAnimeDetail(animeId!, signal),
    enabled: animeId !== null,
    staleTime: 10 * 60 * 1000,
  });
}
