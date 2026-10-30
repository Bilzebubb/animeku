import type { AnimeSummary } from "../../types/anime";
import { apiGet, type Pagination } from "./client";
import { mapAnimeList } from "./mappers";
import type { AnimeListDto } from "./schemas";

const SOURCE = "otakudesu";

export interface PagedResult<T> {
  items: T[];
  pagination: Pagination | null;
}

export async function getOngoingAnime(
  page = 1,
  signal?: AbortSignal,
): Promise<PagedResult<AnimeSummary>> {
  const response = await apiGet<AnimeListDto>(
    `/${SOURCE}/ongoing?page=${page}`,
    { signal },
  );

  return {
    items: mapAnimeList(response.data?.animeList),
    pagination: response.pagination ?? null,
  };
}
