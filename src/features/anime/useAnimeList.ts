import { useQuery } from "@tanstack/react-query";
import { getAnimeList, getOploverzMovies } from "../../services/api/endpoints";
import type { AnimeStatus } from "../../services/api/otakudesu";

// Daftar di Discover: ongoing/tamat dari otakudesu, movie dari oploverz.
export type AnimeListKind = AnimeStatus | "movie";

export function useAnimeList(kind: AnimeListKind, page: number) {
  return useQuery({
    queryKey: ["anime", kind, page],
    queryFn: ({ signal }) =>
      kind === "movie" ? getOploverzMovies(page, signal) : getAnimeList(kind, page, signal),
    // Data halaman sebelumnya hanya dipakai di daftar yang sama, bukan saat pindah tab.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === kind ? previous : undefined,
    staleTime: 5 * 60 * 1000,
  });
}
