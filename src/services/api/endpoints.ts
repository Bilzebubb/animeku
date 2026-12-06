import type {
  AnimeDetail,
  AnimeSummary,
  EpisodeDetail,
  Genre,
  ScheduleDay,
  StreamServer,
  StreamSource,
} from "../../types/anime";
import { ApiError, fetchDocument, postForm, type Pagination } from "./client";
import { isFiledonEmbed, parseFiledonVideo } from "./filedon";
import { mapAnimeList } from "./mappers";
import {
  animePath,
  episodePath,
  genrePath,
  genresPath,
  ongoingPath,
  parseGenreAnime,
  parseGenres,
  parseAjaxActions,
  parseAnimeCards,
  parseAnimeDetail,
  parseEpisodeDetail,
  parseHome,
  parsePagination,
  parseSchedule,
  parseSearchResults,
  searchPath,
  parseStreamUrl,
} from "./otakudesu";
import { otakudesuAjaxUrl, otakudesuBaseUrl } from "./sources";

export interface PagedResult<T> {
  items: T[];
  pagination: Pagination | null;
}

export async function getOngoingAnime(
  page = 1,
  signal?: AbortSignal,
): Promise<PagedResult<AnimeSummary>> {
  const doc = await fetchDocument(
    `${otakudesuBaseUrl()}${ongoingPath(page)}`,
    signal,
  );

  return {
    items: mapAnimeList(parseAnimeCards(doc.querySelector(".venz"))),
    pagination: parsePagination(doc, page),
  };
}

export async function getAnimeDetail(
  animeId: string,
  signal?: AbortSignal,
): Promise<AnimeDetail> {
  const doc = await fetchDocument(`${otakudesuBaseUrl()}${animePath(animeId)}`, signal);
  const detail = parseAnimeDetail(doc, animeId);
  if (!detail.title) throw new ApiError("Anime tidak ditemukan.", 404);
  return detail;
}

export async function getEpisodeDetail(
  episodeId: string,
  signal?: AbortSignal,
): Promise<EpisodeDetail> {
  const referer = `${otakudesuBaseUrl()}${episodePath(episodeId)}`;
  const doc = await fetchDocument(referer, signal);
  const { serverAction, nonceAction } = parseAjaxActions(doc);

  // Tanpa nonce, daftar server tidak bisa dipakai; pemutar default tetap bisa diputar.
  let nonce = "";
  if (nonceAction) {
    try {
      const result = await postForm<{ data?: string }>(
        otakudesuAjaxUrl(),
        { action: nonceAction },
        referer,
        signal,
      );
      nonce = result.data ?? "";
    } catch (error) {
      if (signal?.aborted) throw error;
    }
  }

  const detail = parseEpisodeDetail(doc, episodeId, nonce, serverAction);
  if (!detail.title) throw new ApiError("Episode tidak ditemukan.", 404);
  return nonce ? detail : { ...detail, servers: [] };
}

export async function getStreamUrl(
  server: StreamServer,
  signal?: AbortSignal,
): Promise<StreamSource> {
  const { referer, ...body } = JSON.parse(server.token) as Record<string, string>;
  const result = await postForm<{ data?: string }>(
    otakudesuAjaxUrl(),
    Object.fromEntries(Object.entries(body).map(([key, value]) => [key, String(value)])),
    referer,
    signal,
  );
  const url = parseStreamUrl(result.data);
  if (!url) throw new ApiError("Server ini tidak menyediakan pemutar. Coba server lain.");

  // Filedon: ambil file MP4 langsung (tanpa iklan, progres bisa dicatat); gagal → tetap pakai embed.
  if (isFiledonEmbed(url)) {
    try {
      const video = parseFiledonVideo(await fetchDocument(url, signal));
      if (video) return { kind: "video", url: video };
    } catch (error) {
      if (signal?.aborted) throw error;
    }
  }
  return { kind: "embed", url };
}

export async function getHome(
  signal?: AbortSignal,
): Promise<{ ongoing: AnimeSummary[]; completed: AnimeSummary[] }> {
  const { ongoing, completed } = parseHome(await fetchDocument(`${otakudesuBaseUrl()}/`, signal));
  if (ongoing.length === 0 && completed.length === 0)
    throw new ApiError("Beranda sumber anime tidak bisa dibaca.");
  return { ongoing: mapAnimeList(ongoing), completed: mapAnimeList(completed) };
}

export async function getSchedule(signal?: AbortSignal): Promise<ScheduleDay[]> {
  const days = parseSchedule(await fetchDocument(`${otakudesuBaseUrl()}/jadwal-rilis/`, signal));
  if (days.length === 0) throw new ApiError("Jadwal rilis tidak bisa dibaca.");
  return days;
}

export async function getGenres(signal?: AbortSignal): Promise<Genre[]> {
  const genres = parseGenres(await fetchDocument(`${otakudesuBaseUrl()}${genresPath}`, signal));
  if (genres.length === 0) throw new ApiError("Daftar genre tidak bisa dibaca.");
  return genres;
}

export async function getAnimeByGenre(
  genreId: string,
  page = 1,
  signal?: AbortSignal,
): Promise<PagedResult<AnimeSummary>> {
  const doc = await fetchDocument(`${otakudesuBaseUrl()}${genrePath(genreId, page)}`, signal);
  return { items: mapAnimeList(parseGenreAnime(doc)), pagination: parsePagination(doc, page) };
}

export async function searchAnime(query: string, signal?: AbortSignal): Promise<AnimeSummary[]> {
  const doc = await fetchDocument(`${otakudesuBaseUrl()}${searchPath(query)}`, signal);
  return mapAnimeList(parseSearchResults(doc));
}
