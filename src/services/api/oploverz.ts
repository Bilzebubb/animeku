// Oploverz: sumber cadangan untuk episode yang tidak bisa diputar dari otakudesu, dan sumber movie
// (otakudesu hampir tidak punya movie).
// Port sebagian parser oploverz di wajik-anime-api (MIT): https://github.com/wajik45/wajik-anime-api
import type { Genre } from "../../types/anime";
import { webUrl } from "./url";
import { oploverzBaseUrl } from "./sources";

export const oploverzSearchPath = (query: string) => `/?s=${encodeURIComponent(query)}`;

// Hanya link di domain oploverz yang diikuti (alamat lain dari halaman diabaikan).
function oploverzLink(href: string | null | undefined): string | null {
  const url = webUrl(href, oploverzBaseUrl());
  return url && new URL(url).origin === oploverzBaseUrl() ? url : null;
}

export interface OploverzCard {
  title: string;
  // Alamat halaman seri/movie (di domain oploverz).
  url: string;
  // Slug dari /anime/<slug>/ (dipakai sebagai id movie).
  slug: string;
  posterUrl: string | null;
  // "TV", "Movie", "OVA", ... (label di kartu).
  type: string;
}

// Kartu anime di hasil pencarian dan daftar (`.listupd article.bs`).
export function parseOploverzCards(doc: Document): OploverzCard[] {
  return Array.from(doc.querySelectorAll(".listupd article.bs a.tip"), (a) => {
    const url = oploverzLink(a.getAttribute("href"));
    const [section, slug] = url ? new URL(url).pathname.split("/").filter(Boolean) : [];
    return {
      title: a.getAttribute("title")?.trim() || a.querySelector(".tt")?.textContent?.trim() || "",
      url: url ?? "",
      slug: section === "anime" && slug ? slug : "",
      posterUrl: webUrl(a.querySelector("img")?.getAttribute("src"), oploverzBaseUrl()),
      type: a.querySelector(".typez")?.textContent?.trim() ?? "",
    };
  }).filter((card) => card.title && card.url && card.slug);
}

export const oploverzMoviesPath = (page: number) =>
  `/anime/?type=Movie&order=update${page > 1 ? `&page=${page}` : ""}`;

// Daftar oploverz hanya punya tombol "Next"/"Prev", tanpa jumlah halaman.
export const oploverzHasNextPage = (doc: Document) => doc.querySelector(".hpage a.r") !== null;

export interface OploverzSeries {
  title: string;
  posterUrl: string | null;
  synopsis: string[];
  // id = slug genre (/genres/<id>/), sama dengan slug genre otakudesu.
  genres: Genre[];
  // Baris info, mis. "Type: Movie", "Duration: 105 min.".
  info: { label: string; value: string }[];
  // Halaman "episode" pertama; movie hanya punya satu (mis. "Bluray").
  episodeUrl: string | null;
}

// Halaman seri/movie: /anime/<slug>/.
export function parseOploverzSeries(doc: Document): OploverzSeries {
  const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, " ").trim() ?? "";
  const title = text(doc.querySelector("h1.entry-title"));
  const synopsis = Array.from(doc.querySelectorAll(".entry-content p"), text).filter(Boolean);
  // Sumber sering menempelkan judul di awal sinopsis ("Jujutsu Kaisen 0Yuta Okkotsu adalah ...").
  if (title && synopsis[0]?.startsWith(title)) synopsis[0] = synopsis[0].slice(title.length).trim();
  return {
    title,
    posterUrl: webUrl(doc.querySelector(".thumb img")?.getAttribute("src"), oploverzBaseUrl()),
    synopsis: synopsis.filter(Boolean),
    genres: Array.from(doc.querySelectorAll(".genxed a"), (a) => ({
      id: a.getAttribute("href")?.split("/").filter(Boolean).pop() ?? "",
      title: text(a),
    })).filter((genre) => genre.id && genre.title),
    info: Array.from(doc.querySelectorAll(".info-content .spe span"), (span) => {
      const label = text(span.querySelector("b")).replace(/:$/, "");
      return { label, value: text(span).slice(text(span.querySelector("b")).length).trim() };
    }).filter((row) => ["Type", "Status", "Studio", "Duration", "Season"].includes(row.label) && row.value),
    episodeUrl: oploverzLink(doc.querySelector(".eplister ul li a")?.getAttribute("href")),
  };
}

// Daftar episode di halaman seri: nomor episode → alamat halaman episode.
export function parseOploverzEpisodes(doc: Document): { number: number; url: string }[] {
  return Array.from(doc.querySelectorAll(".eplister ul li a"), (a) => ({
    number: Number(a.querySelector(".epl-num")?.textContent?.trim()),
    url: oploverzLink(a.getAttribute("href")),
  })).filter((item): item is { number: number; url: string } => Number.isInteger(item.number) && Boolean(item.url));
}

// Pemutar: iframe bawaan + pilihan server (`select.mirror`, nilai = HTML <iframe> dalam base64). Hanya http(s).
export function parseOploverzStreams(doc: Document): string[] {
  const fromMirror = Array.from(doc.querySelectorAll("select.mirror option"), (option) => {
    try {
      return atob(option.getAttribute("value") ?? "").match(/<iframe[^>]+src="([^"]+)"/i)?.[1];
    } catch {
      return undefined;
    }
  });
  const sources = [doc.querySelector("#embed_holder iframe")?.getAttribute("src"), ...fromMirror];
  const urls = sources.map((src) => webUrl(src, oploverzBaseUrl()));
  return [...new Set(urls.filter((url): url is string => url !== null))];
}
