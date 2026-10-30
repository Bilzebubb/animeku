import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getOngoingAnime } from "../../services/api/endpoints";

export function useOngoingAnime(page: number) {
  return useQuery({
    queryKey: ["anime", "ongoing", page],
    queryFn: ({ signal }) => getOngoingAnime(page, signal),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });
}
