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

// --- Pencarian: judul lain (Inggris/Jepang/romaji dari Kitsu) dan urutan menurut kemiripan ---

// Judul yang dicari lagi di sumber, selain kata kunci pengguna: judul dasar seri, tanpa duplikat, paling banyak `max`.
// Judul dasar yang terlalu pendek (mis. "Re:Zero" → "Re") diganti judul lengkapnya.
export function searchTerms(query: string, titles: string[], max = 3): string[] {
  const seen = new Set([normalizeTitle(query)]);
  const terms: string[] = [];
  for (const title of titles) {
    const series = normalizeTitle(seriesTitle(title)).length >= 3 ? seriesTitle(title) : title.trim();
    const key = normalizeTitle(series);
    if (key.length < 3 || seen.has(key)) continue;
    seen.add(key);
    terms.push(series);
    if (terms.length === max) break;
  }
  return terms;
}

// Kemiripan dua judul yang sudah dinormalisasi: 2 kalau sama persis, 1 kalau yang satu memuat yang lain,
// selain itu koefisien Dice bigram (0..1).
function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 2;
  if (a.includes(b) || b.includes(a)) return 1;
  const pairs = (s: string) => Array.from({ length: s.length - 1 }, (_, i) => s.slice(i, i + 2));
  const left = pairs(a);
  const right = pairs(b);
  if (left.length === 0 || right.length === 0) return 0;
  const counts = new Map<string, number>();
  for (const pair of right) counts.set(pair, (counts.get(pair) ?? 0) + 1);
  let shared = 0;
  for (const pair of left) {
    const count = counts.get(pair) ?? 0;
    if (count > 0) {
      shared++;
      counts.set(pair, count - 1);
    }
  }
  return (2 * shared) / (left.length + right.length);
}

// Gabungkan hasil beberapa pencarian (tanpa duplikat id) lalu urutkan dari yang paling mirip dengan salah satu target.
// Urutan sumber dipertahankan untuk nilai yang sama. Kalau ada yang jelas cocok, hasil yang hampir tidak mirip
// dibuang (sumber mencocokkan per kata, mis. "pice" juga memberi judul dengan "spice").
export function rankByTitle<T extends { id: string; title: string }>(lists: T[][], targets: string[]): T[] {
  const keys = targets.map(normalizeTitle).filter((key) => key.length >= 2);
  const seen = new Set<string>();
  const items = lists.flat().filter((item) => !seen.has(item.id) && seen.add(item.id));
  const score = (item: T) => Math.max(0, ...keys.map((key) => similarity(normalizeTitle(item.title), key)));
  const scored = items.map((item, index) => ({ item, index, score: score(item) }));
  const best = Math.max(0, ...scored.map((s) => s.score));
  return scored
    .filter((s) => best < 0.8 || s.score >= 0.3)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ item }) => item);
}
