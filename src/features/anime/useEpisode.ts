import { useQuery } from "@tanstack/react-query";
import {
  getEpisodeDetail,
  getStreamUrl,
} from "../../services/api/endpoints";
import type { StreamServer } from "../../types/anime";

export function useEpisode(episodeId: string) {
  return useQuery({
    queryKey: ["episode", episodeId],
    queryFn: ({ signal }) => getEpisodeDetail(episodeId, signal),
    // Nonce server dari sumber punya masa berlaku; ambil ulang setelah 30 menit.
    staleTime: 30 * 60 * 1000,
  });
}

export function useStreamUrl(server: StreamServer | null) {
  return useQuery({
    queryKey: ["stream", server?.token],
    queryFn: ({ signal }) => getStreamUrl(server!, signal),
    enabled: server !== null,
    staleTime: 30 * 60 * 1000,
    retry: false,
  });
}
