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
  animeListPath,
  type AnimeStatus,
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
import {
  oploverzSearchPath,
  parseOploverzEpisodes,
  oploverzHasNextPage,
  oploverzMoviesPath,
  parseOploverzCards,
  parseOploverzSeries,
  type OploverzCard,
  type OploverzSeries,
  parseOploverzStreams,
} from "./oploverz";
import { komikuApiUrl, komikuBaseUrl, oploverzBaseUrl, otakudesuAjaxUrl, otakudesuBaseUrl } from "./sources";
import { normalizeTitle, rankByTitle, searchTerms, seriesTitle } from "./titles";
import { kitsuTitles } from "./kitsu";
import { oploverzId } from "./ids";
import type { ChapterPages, MangaDetail, MangaSummary } from "../../types/manga";
import {
  chapterPath,
  mangaHasNextPage,
  mangaListPath,
  mangaPath,
  mangaSearchPath,
  parseChapter,
  parseMangaCards,
  parseMangaDetail,
  type MangaListKind,
} from "./komiku";

export interface PagedResult<T> {
  items: T[];
  pagination: Pagination | null;
}

export async function getAnimeList(
  status: AnimeStatus,
  page = 1,
  signal?: AbortSignal,
): Promise<PagedResult<AnimeSummary>> {
  const doc = await fetchDocument(
    `${otakudesuBaseUrl()}${animeListPath(status, page)}`,
    signal,
  );

  return {
    items: mapAnimeList(
      parseAnimeCards(doc.querySelector(".venz"), status === "complete" ? "completed" : "ongoing"),
    ),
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

// Pencarian yang memaafkan typo dan judul Inggris/Jepang: kata kunci dicari langsung di sumber, sementara Kitsu
// memberi judul resminya; judul-judul itu dicari lagi di sumber, lalu semua hasil diurutkan menurut kemiripan.
// Kitsu atau pencarian tambahan yang gagal tidak menggagalkan pencarian langsung.
async function searchWithTitles<T extends { id: string; title: string }>(
  query: string,
  kind: "anime" | "manga",
  search: (term: string) => Promise<T[]>,
  signal?: AbortSignal,
): Promise<T[]> {
  const quiet = <R,>(promise: Promise<R[]>) =>
    promise.catch((error) => {
      if (signal?.aborted) throw error;
      return [] as R[];
    });
  const [direct, groups] = await Promise.all([search(query), quiet(kitsuTitles(query, kind, signal))]);
  const more = await Promise.all(searchTerms(query, groups.flat()).map((term) => quiet(search(term))));
  // Patokan urutan: kata kunci dan judul hasil Kitsu teratas saja; hasil Kitsu lain hanya ikut dicari.
  return rankByTitle([direct, ...more], [query, ...(groups[0] ?? [])]);
}

export async function searchAnime(query: string, signal?: AbortSignal): Promise<AnimeSummary[]> {
  return searchWithTitles(
    query,
    "anime",
    async (term) => mapAnimeList(parseSearchResults(await fetchDocument(`${otakudesuBaseUrl()}${searchPath(term)}`, signal))),
    signal,
  );
}

// Anime terkait (season lain, movie, OVA, spin-off): hasil pencarian judul dasar seri yang judulnya memuat judul dasar itu.
// Pencarian sumber mencocokkan per kata ("One Piece" juga memberi "Horimiya: Piece"), jadi disaring lagi di sini.
export async function getRelatedAnime(
  title: string,
  animeId: string,
  signal?: AbortSignal,
): Promise<AnimeSummary[]> {
  const series = seriesTitle(title);
  const key = normalizeTitle(series);
  if (key.length < 3) return [];
  const matches = (title: string) => normalizeTitle(title).includes(key);
  const [otakudesu, oploverz] = await Promise.all([
    searchAnime(series, signal),
    // Movie dari oploverz; gagal → tetap tampilkan hasil otakudesu.
    fetchDocument(`${oploverzBaseUrl()}${oploverzSearchPath(series)}`, signal)
      .then(parseOploverzCards)
      .catch((error) => {
        if (signal?.aborted) throw error;
        return [];
      }),
  ]);
  const related = otakudesu.filter((anime) => anime.id !== animeId && matches(anime.title));
  // Movie yang juga ada di otakudesu tidak ditampilkan dua kali.
  const known = new Set(related.map((anime) => normalizeTitle(anime.title)));
  const movies = oploverz.filter(
    (card) => card.type === "Movie" && matches(card.title) && !known.has(normalizeTitle(card.title)),
  );
  return [...related, ...movies.map(oploverzSummary)];
}

const oploverzSummary = (card: OploverzCard): AnimeSummary => ({
  id: oploverzId(card.slug),
  title: card.title,
  posterUrl: card.posterUrl,
  latestEpisode: null,
  releaseDay: null,
  latestReleaseDate: null,
});

// Daftar movie oploverz, terbaru diperbarui di depan.
export async function getOploverzMovies(page = 1, signal?: AbortSignal): Promise<PagedResult<AnimeSummary>> {
  const doc = await fetchDocument(`${oploverzBaseUrl()}${oploverzMoviesPath(page)}`, signal);
  const hasNextPage = oploverzHasNextPage(doc);
  return {
    items: parseOploverzCards(doc).map(oploverzSummary),
    pagination: {
      currentPage: page,
      prevPage: page > 1 ? page - 1 : null,
      hasPrevPage: page > 1,
      nextPage: hasNextPage ? page + 1 : null,
      hasNextPage,
      totalPages: null,
    },
  };
}

// Halaman movie (atau seri) oploverz.
export async function getOploverzMovie(slug: string, signal?: AbortSignal): Promise<OploverzSeries> {
  const movie = parseOploverzSeries(
    await fetchDocument(`${oploverzBaseUrl()}/anime/${encodeURIComponent(slug)}/`, signal),
  );
  if (!movie.title) throw new ApiError("Movie tidak ditemukan.", 404);
  return movie;
}

// Pemutar di halaman episode oploverz. Filedon diputar langsung sebagai MP4 (tanpa iklan, progres tersimpan);
// yang lain tetap embed. embedUrl = alamat asli, untuk nama tombol host.
export async function getOploverzStreams(
  episodeUrl: string,
  signal?: AbortSignal,
): Promise<{ embedUrl: string; source: StreamSource }[]> {
  const embeds = parseOploverzStreams(await fetchDocument(episodeUrl, signal));
  if (embeds.length === 0) throw new ApiError("Pemutar movie ini tidak tersedia.");
  return Promise.all(
    embeds.map(async (embedUrl) => {
      if (isFiledonEmbed(embedUrl)) {
        try {
          const video = parseFiledonVideo(await fetchDocument(embedUrl, signal));
          if (video) return { embedUrl, source: { kind: "video" as const, url: video } };
        } catch (error) {
          if (signal?.aborted) throw error;
        }
      }
      return { embedUrl, source: { kind: "embed" as const, url: embedUrl } };
    }),
  );
}

// Episode yang sama di oploverz (cadangan kalau server otakudesu tidak bisa diputar); null kalau tidak ditemukan.
// shortcut: anime dicocokkan dari judul yang sama persis (setelah dinormalisasi), bukan kemiripan; judul yang
// ditulis beda antar sumber (mis. "Season 2" vs "S2") tidak ketemu. Lebih baik "tidak ditemukan" daripada anime lain.
export async function findOploverzEpisode(
  animeTitle: string,
  episodeNumber: number,
  signal?: AbortSignal,
): Promise<{ title: string; streams: string[] } | null> {
  const results = parseOploverzCards(
    await fetchDocument(`${oploverzBaseUrl()}${oploverzSearchPath(animeTitle)}`, signal),
  );
  const anime = results.find((result) => normalizeTitle(result.title) === normalizeTitle(animeTitle));
  if (!anime) return null;

  const episode = parseOploverzEpisodes(await fetchDocument(anime.url, signal)).find(
    (item) => item.number === episodeNumber,
  );
  if (!episode) return null;

  const streams = parseOploverzStreams(await fetchDocument(episode.url, signal));
  return streams.length > 0 ? { title: `${anime.title} Episode ${episodeNumber}`, streams } : null;
}

// --- Manga (Komiku) ---

export async function getMangaList(
  kind: MangaListKind,
  page = 1,
  signal?: AbortSignal,
): Promise<PagedResult<MangaSummary>> {
  const doc = await fetchDocument(`${komikuApiUrl()}${mangaListPath(kind, page)}`, signal);
  const hasNextPage = mangaHasNextPage(doc);
  return {
    items: parseMangaCards(doc),
    pagination: {
      currentPage: page,
      prevPage: page > 1 ? page - 1 : null,
      hasPrevPage: page > 1,
      nextPage: hasNextPage ? page + 1 : null,
      hasNextPage,
      totalPages: null,
    },
  };
}

export async function searchManga(query: string, signal?: AbortSignal): Promise<MangaSummary[]> {
  return searchWithTitles(
    query,
    "manga",
    async (term) => parseMangaCards(await fetchDocument(`${komikuApiUrl()}${mangaSearchPath(term)}`, signal)),
    signal,
  );
}

export async function getMangaDetail(mangaId: string, signal?: AbortSignal): Promise<MangaDetail> {
  const detail = parseMangaDetail(await fetchDocument(`${komikuBaseUrl()}${mangaPath(mangaId)}`, signal), mangaId);
  if (detail.chapters.length === 0 && !detail.posterUrl) throw new ApiError("Komik tidak ditemukan.", 404);
  return detail;
}

export async function getChapter(chapterId: string, signal?: AbortSignal): Promise<ChapterPages> {
  const chapter = parseChapter(await fetchDocument(`${komikuBaseUrl()}${chapterPath(chapterId)}`, signal), chapterId);
  if (chapter.images.length === 0) throw new ApiError("Halaman chapter tidak ditemukan.", 404);
  return chapter;
}
