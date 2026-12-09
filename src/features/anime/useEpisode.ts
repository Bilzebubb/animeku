import { useQuery } from "@tanstack/react-query";
import {
  findOploverzEpisode,
  getOploverzMovie,
  getOploverzStreams,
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

// Cadangan oploverz: baru dicari setelah pengguna memintanya (enabled).
export function useOploverzEpisode(animeTitle: string | null, episodeNumber: number | null, enabled: boolean) {
  return useQuery({
    queryKey: ["oploverz", animeTitle, episodeNumber],
    queryFn: ({ signal }) => findOploverzEpisode(animeTitle!, episodeNumber!, signal),
    enabled: enabled && animeTitle !== null && episodeNumber !== null,
    staleTime: 30 * 60 * 1000,
    retry: false,
  });
}

export function useOploverzMovie(slug: string) {
  return useQuery({
    queryKey: ["oploverz", "movie", slug],
    queryFn: ({ signal }) => getOploverzMovie(slug, signal),
    staleTime: 10 * 60 * 1000,
  });
}

// Pemutar movie: baru dimuat setelah pengguna menekan "Tonton".
export function useOploverzStreams(episodeUrl: string | null, enabled: boolean) {
  return useQuery({
    queryKey: ["oploverz", "streams", episodeUrl],
    queryFn: ({ signal }) => getOploverzStreams(episodeUrl!, signal),
    enabled: enabled && episodeUrl !== null,
    staleTime: 30 * 60 * 1000,
    retry: false,
  });
}
