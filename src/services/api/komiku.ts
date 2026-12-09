// Komiku: sumber manga/manhwa/manhua. Daftar & pencarian dari api.komiku.org, detail & halaman baca dari komiku.org.
// Port parser manga-api (MIT): https://github.com/febryardiansyah/manga-api
import type { ChapterLink, ChapterPages, MangaDetail, MangaSummary } from "../../types/manga";
import { komikuSlug } from "./ids";
import { webUrl } from "./url";
import { komikuBaseUrl } from "./sources";

export type MangaListKind = "latest" | "popular" | "manhwa" | "manhua";

// Halaman 1 tanpa /page/1/ (sama seperti situsnya).
export function mangaListPath(kind: MangaListKind, page: number): string {
  const paged = (base: string) => (page > 1 ? `${base}page/${page}/` : base);
  switch (kind) {
    case "latest":
      return paged("/manga/");
    case "popular":
      return paged("/other/rekomendasi/");
    default:
      return `${paged("/manga/")}?orderby=&category_name=${kind}&genre=&genre2=&status=`;
  }
}

export const mangaSearchPath = (query: string) => `/?post_type=manga&s=${encodeURIComponent(query)}`;
export const mangaPath = (mangaId: string) => `/manga/${mangaId}/`;
export const chapterPath = (chapterId: string) => `/${chapterId}/`;

const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, " ").trim() || null;

// Thumbnail di kartu dipotong lanskap (?resize=450,235); minta versi utuh yang lebih kecil untuk poster tegak.
function posterOf(img: Element | null | undefined): string | null {
  const url = webUrl(img?.getAttribute("data-src") || img?.getAttribute("src"), komikuBaseUrl());
  if (!url) return null;
  const parsed = new URL(url);
  parsed.search = "?w=300";
  return parsed.toString();
}

// Kartu di daftar, pencarian, populer (`.bge`).
export function parseMangaCards(doc: Document): MangaSummary[] {
  return Array.from(doc.querySelectorAll(".bge"), (card) => {
    const link = card.querySelector(".kan a[href*='/manga/']") ?? card.querySelector("a[href*='/manga/']");
    // Tautan chapter terakhir: "Terbaru: Chapter 46" (kalau tidak ada, yang pertama: "Awal: ...").
    const chapters = card.querySelectorAll(".new1 a");
    const latest = chapters[chapters.length - 1];
    const updated = text(card.querySelector(".kan .judul2"))?.split("|")[1]?.trim() || null;
    return {
      id: komikuSlug(link?.getAttribute("href")) ?? "",
      title: text(card.querySelector(".kan h3")) ?? "",
      posterUrl: posterOf(card.querySelector(".bgei img")),
      type: text(card.querySelector(".tpe1_inf b")),
      latestChapter: text(latest?.querySelector("span:last-child")),
      updated,
    };
  }).filter((manga) => manga.id && manga.title);
}

// Halaman berikutnya dimuat situsnya lewat htmx (`hx-get=".../page/N/"`); ada = masih ada halaman lanjutan.
export const mangaHasNextPage = (doc: Document) => doc.querySelector("[hx-get*='/page/']") !== null;

// Baris tabel info: "Judul:", "Tipe:", "Author:", ... → isi kolom kedua.
function infoRow(doc: Document, label: string): string | null {
  const row = Array.from(doc.querySelectorAll(".inftable tr")).find((tr) =>
    text(tr.querySelector("td"))?.toLowerCase().startsWith(label.toLowerCase()),
  );
  const value = text(row?.querySelectorAll("td")[1]);
  // Komiku menulis "-" untuk isian yang kosong.
  return value && /[\p{L}\p{N}]/u.test(value) ? value : null;
}

export function parseMangaDetail(doc: Document, mangaId: string): MangaDetail {
  const chapters: ChapterLink[] = Array.from(doc.querySelectorAll("#Daftar_Chapter tr"), (row) => {
    const link = row.querySelector("td.judulseries a");
    return {
      id: komikuSlug(link?.getAttribute("href")) ?? "",
      title: text(link) ?? "",
      date: text(row.querySelector("td.tanggalseries")),
    };
  }).filter((chapter) => chapter.id && chapter.title);

  return {
    id: mangaId,
    title:
      infoRow(doc, "Judul:") ??
      text(doc.querySelector("#Judul h1 [itemprop='name']")) ??
      text(doc.querySelector("#Judul h1"))?.replace(/^Komik\s+/i, "") ??
      mangaId,
    altTitle: infoRow(doc, "Judul Alternatif"),
    posterUrl: webUrl(doc.querySelector(".ims img")?.getAttribute("src"), komikuBaseUrl()),
    type: infoRow(doc, "Tipe"),
    author: infoRow(doc, "Author") ?? infoRow(doc, "Pengarang"),
    status: infoRow(doc, "Status"),
    readingDirection: infoRow(doc, "Cara Baca"),
    genres: Array.from(doc.querySelectorAll(".inftable ul.genre li"), (li) => text(li) ?? "").filter(Boolean),
    synopsis: text(doc.querySelector("p.desc")) ?? text(doc.querySelector("#Sinopsis p")),
    chapters,
  };
}

export function parseChapter(doc: Document, chapterId: string): ChapterPages {
  // Gambar halaman dimuat malas (data-src); gambar pembuka situs (/asset/) dilewati.
  const images = Array.from(doc.querySelectorAll("#Baca_Komik img"), (img) =>
    webUrl(img.getAttribute("data-src") || img.getAttribute("src"), komikuBaseUrl()),
  ).filter((url): url is string => url !== null && !new URL(url).pathname.startsWith("/asset/"));

  return {
    id: chapterId,
    title: text(doc.querySelector("#Judul h1")) ?? chapterId,
    mangaId: komikuSlug(doc.querySelector(".toolbar a[href*='/manga/']")?.getAttribute("href")),
    images,
  };
}
