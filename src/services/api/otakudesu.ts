// Port dari parser otakudesu di wajik-anime-api (MIT): https://github.com/wajik45/wajik-anime-api
import type {
  AnimeDetail,
  AnimeSummary,
  EpisodeDetail,
  EpisodeLink,
  Genre,
  ScheduleDay,
  StreamServer,
} from "../../types/anime";
import type { Pagination } from "./client";
import type { AnimeListItemDto } from "./schemas";
import { otakudesuBaseUrl } from "./sources";


function text(el: Element | null, pattern?: RegExp): string {
  const value = el?.textContent?.trim() ?? "";
  if (!pattern) return value;
  return value.match(pattern)?.[1]?.trim() ?? value;
}

// Alamat dari HTML sumber yang akan dimuat di iframe: hanya http(s). `javascript:` di iframe ber-allow-same-origin
// berjalan sebagai bagian aplikasi (akses penuh ke API Tauri). Alamat relatif (`//host/...`) dilengkapi.
export function webUrl(src: string | null | undefined): string | null {
  if (!src) return null;
  try {
    const url = new URL(src, otakudesuBaseUrl());
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function lastPathSegment(href: string | null | undefined): string {
  return href?.split("/").filter(Boolean).pop() ?? "";
}

function pageFromLink(el: Element | null): number | null {
  const match = el?.getAttribute("href")?.match(/page\/(\d+)\//);
  return Number(match?.[1] ?? el?.textContent) || null;
}

// Beranda punya dua blok `.venz`: anime sedang tayang lalu anime baru selesai.
export function parseHome(doc: Document): { ongoing: AnimeListItemDto[]; completed: AnimeListItemDto[] } {
  const [ongoing, completed] = Array.from(doc.querySelectorAll(".venz"));
  return { ongoing: parseAnimeCards(ongoing), completed: parseAnimeCards(completed, "completed") };
}

export function parseSchedule(doc: Document): ScheduleDay[] {
  return Array.from(doc.querySelectorAll(".kglist321"), (day) => ({
    day: text(day.querySelector("h2")),
    anime: Array.from(day.querySelectorAll("ul li a"), (a) => ({
      id: lastPathSegment(a.getAttribute("href")),
      title: text(a),
    })).filter((anime) => anime.id && anime.title),
  })).filter((day) => day.day);
}

export const searchPath = (query: string) =>
  `/?s=${encodeURIComponent(query)}&post_type=anime`;

export function parseSearchResults(doc: Document): AnimeListItemDto[] {
  return Array.from(doc.querySelectorAll("ul.chivsrc li"), (el) => {
    const link = el.querySelector("h2 a");
    const poster = el.querySelector("img");
    return {
      // Judul hasil pencarian diberi akhiran "Subtitle Indonesia" oleh sumber.
      title: text(link).replace(/\s+(Subtitle Indonesia|Sub Indo)$/i, ""),
      poster: poster?.getAttribute("data-src") || poster?.getAttribute("src") || "",
      animeId: lastPathSegment(link?.getAttribute("href")),
      otakudesuUrl: link?.getAttribute("href") ?? undefined,
    };
  });
}

export function ongoingPath(page: number): string {
  return page > 1 ? `/ongoing-anime/page/${page}/` : "/ongoing-anime/";
}

// `block` = satu blok `.venz`. Kartu anime selesai memakai ".epztipe" untuk skor, bukan hari rilis.
export function parseAnimeCards(
  block: Element | null | undefined,
  kind: "ongoing" | "completed" = "ongoing",
): AnimeListItemDto[] {
  return Array.from(block?.querySelectorAll("ul li") ?? [], (el) => {
    const link = el.querySelector(".thumb a");
    const poster = el.querySelector(".thumbz img");
    return {
      title: text(el.querySelector("h2.jdlflm")),
      poster: poster?.getAttribute("data-src") || poster?.getAttribute("src") || "",
      episodes: text(el.querySelector(".epz"), /Episode (\S+)/),
      animeId: lastPathSegment(link?.getAttribute("href")),
      latestReleaseDate: text(el.querySelector(".newnime")),
      releaseDay: kind === "ongoing" ? text(el.querySelector(".epztipe")) : undefined,
      otakudesuUrl: link?.getAttribute("href") ?? undefined,
    };
  });
}

export const genresPath = "/genre-list/";
export const genrePath = (genreId: string, page: number) =>
  page > 1
    ? `/genres/${encodeURIComponent(genreId)}/page/${page}/`
    : `/genres/${encodeURIComponent(genreId)}/`;

function parseGenreLinks(links: Iterable<Element>): Genre[] {
  return Array.from(links, (a) => ({
    id: lastPathSegment(a.getAttribute("href")),
    title: text(a),
  })).filter((genre) => genre.id && genre.title);
}

export const parseGenres = (doc: Document) => parseGenreLinks(doc.querySelectorAll("ul.genres li a"));

export function parseGenreAnime(doc: Document): AnimeListItemDto[] {
  return Array.from(doc.querySelectorAll(".page .col-anime"), (el) => {
    const link = el.querySelector(".col-anime-title a");
    const poster = el.querySelector(".col-anime-cover img");
    return {
      title: text(el.querySelector(".col-anime-title")),
      poster: poster?.getAttribute("data-src") || poster?.getAttribute("src") || "",
      // Di halaman genre ini jumlah episode total ("23 Eps"), bukan episode terbaru.
      episodes: text(el.querySelector(".col-anime-eps"), /(\S+) Eps/),
      animeId: lastPathSegment(link?.getAttribute("href")),
      otakudesuUrl: link?.getAttribute("href") ?? undefined,
    };
  });
}

export function parsePagination(doc: Document, page: number): Pagination | null {
  const nav = doc.querySelector(".pagination .pagenavix");
  if (!nav) return null;

  const currentPage = Number(text(nav.querySelector(".page-numbers.current"))) || page;
  const nextEl = nav.querySelector(".page-numbers.next");
  const prevPage = currentPage > 1 ? currentPage - 1 : null;
  const nextPage = pageFromLink(nextEl);
  const last = nav.lastElementChild;
  const totalPages =
    (last === nextEl ? pageFromLink(last?.previousElementSibling ?? null) : pageFromLink(last)) ??
    currentPage;

  return {
    currentPage,
    prevPage,
    hasPrevPage: prevPage !== null,
    nextPage,
    hasNextPage: nextPage !== null,
    totalPages,
  };
}

export const animePath = (animeId: string) => `/anime/${encodeURIComponent(animeId)}/`;
export const episodePath = (episodeId: string) => `/episode/${encodeURIComponent(episodeId)}/`;

function episodeLinks(links: Iterable<Element>): EpisodeLink[] {
  return Array.from(links, (a) => {
    const label = text(a);
    const number = label.match(/Episode\s+(\d+)/)?.[1];
    return {
      id: lastPathSegment(a.getAttribute("href")),
      title: number ? `Episode ${number}` : label,
    };
  }).filter((episode) => episode.id);
}

export function parseAnimeDetail(doc: Document, animeId: string): AnimeDetail {
  // Tiap baris info berbentuk "<b>Label</b>: nilai".
  const info = new Map<string, string>();
  for (const row of doc.querySelectorAll(".infozingle p")) {
    const [label, ...rest] = (row.textContent ?? "").split(":");
    const value = rest.join(":").trim();
    if (label && value) info.set(label.trim().toLowerCase(), value);
  }
  const field = (label: string) => info.get(label) ?? null;

  const episodeHeader = Array.from(doc.querySelectorAll(".smokelister")).find((el) => {
    const label = el.textContent?.toLowerCase() ?? "";
    return label.includes("episode") && !label.includes("batch");
  });
  const poster = doc.querySelector(".fotoanime img");

  return {
    id: animeId,
    title: field("judul") ?? text(doc.querySelector("h1")),
    japaneseTitle: field("japanese"),
    posterUrl: poster?.getAttribute("data-src") || poster?.getAttribute("src") || null,
    score: field("skor"),
    type: field("tipe"),
    status: field("status"),
    totalEpisodes: field("total episode"),
    duration: field("durasi"),
    aired: field("tanggal rilis"),
    studios: field("studio"),
    genres: parseGenreLinks(doc.querySelectorAll(".infozingle a[href*='/genres/']")),
    synopsis: Array.from(doc.querySelectorAll(".sinopc p"), (p) => text(p)).filter(Boolean),
    episodes: episodeLinks(episodeHeader?.nextElementSibling?.querySelectorAll("li a") ?? []),
    related: parseRelatedAnime(doc, animeId),
  };
}

function parseRelatedAnime(doc: Document, animeId: string): AnimeSummary[] {
  return Array.from(doc.querySelectorAll(".isi-recommend-anime-series .isi-konten"), (el) => {
    const poster = el.querySelector("img");
    return {
      id: lastPathSegment(el.querySelector(".isi-anime a")?.getAttribute("href")),
      title: text(el.querySelector(".judul-anime")),
      posterUrl: poster?.getAttribute("data-src") || poster?.getAttribute("src") || null,
      latestEpisode: null,
      releaseDay: null,
      latestReleaseDate: null,
    };
  }).filter((anime) => anime.id && anime.title && anime.id !== animeId);
}

// Server yang tidak bisa diputar di aplikasi (dicek 30 Nov 2026):
// - desustream (default, odcdn, odstream, ondesu*): CSP frame-ancestors hanya mengizinkan otakudesu.
// - vidhide: menolak iframe ber-sandbox (yang dipakai untuk memblokir popup iklan).
// shortcut: dicocokkan lewat nama server/host; perbarui kalau otakudesu menambah server baru.
const BLOCKED_SERVER = /^(odcdn|odstream|ondesu|vidhide)/i;
const isBlockedEmbed = (url: string) => new URL(url, otakudesuBaseUrl()).hostname.includes("desustream");

// Urutan preferensi: filedon (tanpa kuota) lalu mega (kuota transfer gratis terbatas).
const SERVER_PREFERENCE = ["filedon", "mega"];

// Server kualitas tertinggi dengan host yang paling disukai; null kalau tidak ada server.
// Dengan preferredQuality: kualitas itu, atau yang terdekat di bawahnya, atau kalau tidak ada, yang terkecil di atasnya.
export function preferredServer(
  servers: StreamServer[],
  preferredQuality: number | null = null,
): StreamServer | null {
  const rank = (s: StreamServer) => {
    const index = SERVER_PREFERENCE.indexOf(s.name.toLowerCase());
    return index === -1 ? SERVER_PREFERENCE.length : index;
  };
  const quality = (s: StreamServer) => Number.parseInt(s.quality, 10) || 0;
  const distance = (s: StreamServer) =>
    preferredQuality === null
      ? -quality(s)
      : quality(s) <= preferredQuality
        ? preferredQuality - quality(s)
        : 100_000 + quality(s);
  return [...servers].sort((a, b) => distance(a) - distance(b) || rank(a) - rank(b))[0] ?? null;
}

// `data-content` server berisi JSON base64 {id, i, q}; nonce & action ditambahkan agar bisa langsung dikirim ke admin-ajax.
export function parseEpisodeDetail(
  doc: Document,
  episodeId: string,
  nonce: string,
  serverAction: string,
): EpisodeDetail {
  const referer = `${otakudesuBaseUrl()}${episodePath(episodeId)}`;
  const servers: StreamServer[] = [];
  for (const a of doc.querySelectorAll(".mirrorstream ul li a[data-content]")) {
    if (BLOCKED_SERVER.test(text(a))) continue;
    try {
      const data = JSON.parse(atob(a.getAttribute("data-content") ?? ""));
      servers.push({
        name: text(a),
        quality: String(data.q ?? ""),
        token: JSON.stringify({ ...data, nonce, action: serverAction, referer }),
      });
    } catch {
      // Server dengan data rusak dilewati.
    }
  }

  const nav = Array.from(doc.querySelectorAll(".flir a"));
  const navId = (pattern: RegExp) =>
    lastPathSegment(nav.find((a) => pattern.test(text(a)))?.getAttribute("href")) || null;
  const animeLink = nav.find((a) => a.getAttribute("href")?.includes("/anime/"));
  const defaultStreamUrl = webUrl(doc.querySelector(".player-embed iframe")?.getAttribute("src"));

  return {
    id: episodeId,
    title: text(doc.querySelector(".venutama h1.posttl")),
    animeId: lastPathSegment(animeLink?.getAttribute("href")) || null,
    defaultStreamUrl: defaultStreamUrl && !isBlockedEmbed(defaultStreamUrl) ? defaultStreamUrl : null,
    prevEpisodeId: navId(/prev/i),
    nextEpisodeId: navId(/next/i),
    servers,
  };
}

// Script halaman episode memuat dua `action`: urutan pertama untuk ambil server, kedua untuk ambil nonce.
export function parseAjaxActions(doc: Document): { serverAction: string; nonceAction: string } {
  const actions = [
    ...new Set(Array.from(doc.documentElement.innerHTML.matchAll(/action:"([^"]+)"/g), (m) => m[1])),
  ];
  return { serverAction: actions[0] ?? "", nonceAction: actions[1] ?? "" };
}

// Respons admin-ajax: `data` = HTML base64 berisi <iframe src="...">.
export function parseStreamUrl(base64Html: string | undefined): string | null {
  try {
    return webUrl(atob(base64Html ?? "").match(/<iframe[^>]+src="([^"]+)"/i)?.[1]);
  } catch {
    return null;
  }
}
