import { useQuery } from "@tanstack/react-query";
import { searchAnime } from "../../services/api/endpoints";

export function useSearch(query: string) {
  return useQuery({
    queryKey: ["search", query],
    queryFn: ({ signal }) => searchAnime(query, signal),
    enabled: query.length > 0,
    staleTime: 10 * 60 * 1000,
  });
}
