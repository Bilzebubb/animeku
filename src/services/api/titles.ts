// Pengolahan judul anime antar halaman/sumber. Tanpa import supaya bisa dites langsung dengan Node.

// Judul dibandingkan tanpa huruf besar, tanda baca, dan akhiran subtitle.
export const normalizeTitle = (title: string) =>
  title
    .toLowerCase()
    .replace(/subtitle indonesia|sub indo/g, "")
    .replace(/[^a-z0-9]/g, "");

// Judul dasar seri untuk mencari anime terkait: tanpa subjudul sesudah ":" dan tanpa penanda season/part/movie.
// "Youjo Senki Season 2" → "Youjo Senki", "Kimetsu no Yaiba: Yuukaku-hen" → "Kimetsu no Yaiba".
export const seriesTitle = (title: string) =>
  title
    .split(":")[0]
    .replace(
      /\s+(season\s*\d+|\d+(st|nd|rd|th)\s+season|s\d+|part\s*\d+|(the\s+)?final\s+season|movie|ova|ona|special|bd)\b.*$/i,
      "",
    )
    .trim();
