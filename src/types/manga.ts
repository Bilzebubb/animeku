// Manga/manhwa/manhua dari Komiku. id = slug di URL Komiku (manga: /manga/<id>/, chapter: /<id>/).
export interface MangaSummary {
  id: string;
  title: string;
  posterUrl: string | null;
  // "Manga", "Manhwa", "Manhua".
  type: string | null;
  // Mis. "Chapter 46".
  latestChapter: string | null;
  // Teks pendek dari kartu (mis. "3 menit lalu").
  updated: string | null;
}

export interface ChapterLink {
  id: string;
  title: string;
  // Tanggal rilis apa adanya dari sumber (mis. "04/12/2026").
  date: string | null;
}

export interface MangaDetail {
  id: string;
  title: string;
  altTitle: string | null;
  posterUrl: string | null;
  type: string | null;
  author: string | null;
  status: string | null;
  // Mis. "Kanan ke kiri".
  readingDirection: string | null;
  genres: string[];
  synopsis: string | null;
  // Terbaru di depan (urutan sumber).
  chapters: ChapterLink[];
}

export interface ChapterPages {
  id: string;
  title: string;
  // Manga induk (dari tombol daftar chapter di halaman baca); null kalau tidak ditemukan.
  mangaId: string | null;
  images: string[];
}
