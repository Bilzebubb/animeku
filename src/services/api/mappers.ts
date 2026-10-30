import type { AnimeSummary } from "../../types/anime";
import type { AnimeListItemDto } from "./schemas";

export function mapAnimeSummary(dto: AnimeListItemDto): AnimeSummary | null {
  // Tanpa id atau judul, item tidak bisa dipakai: buang, jangan dipalsukan.
  if (!dto.animeId || !dto.title) return null;

  const episode = Number.parseInt(dto.episodes ?? "", 10);

  return {
    id: dto.animeId,
    title: dto.title,
    posterUrl: dto.poster || null,
    latestEpisode: Number.isNaN(episode) ? null : episode,
    releaseDay: dto.releaseDay || null,
    latestReleaseDate: dto.latestReleaseDate || null,
  };
}

export function mapAnimeList(
  dtos: AnimeListItemDto[] | undefined,
): AnimeSummary[] {
  return (dtos ?? [])
    .map(mapAnimeSummary)
    .filter((item): item is AnimeSummary => item !== null);
}
