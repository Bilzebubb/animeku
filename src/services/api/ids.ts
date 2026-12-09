// Movie dari oploverz memakai id "oploverz:<slug>" (juga di favorit & riwayat), supaya tidak bentrok dengan id otakudesu
// dan tautannya ke halaman movie, bukan halaman anime otakudesu. Untuk movie, id episode = id movie.
const OPLOVERZ = "oploverz:";

export const oploverzId = (slug: string) => `${OPLOVERZ}${slug}`;
export const oploverzSlug = (id: string) => (id.startsWith(OPLOVERZ) ? id.slice(OPLOVERZ.length) : null);

export function animeHref(animeId: string) {
  const slug = oploverzSlug(animeId);
  return slug ? `/movie/${slug}` : `/anime/${animeId}`;
}

// Slug Komiku dari href (mutlak atau relatif, domain apa pun): segmen terakhir path, hanya huruf/angka/strip.
// Slug ikut dipakai menyusun URL request, jadi bentuk lain (mis. "..") ditolak.
export function komikuSlug(href: string | null | undefined): string | null {
  if (!href) return null;
  let path: string;
  try {
    path = new URL(href, "https://komiku.invalid").pathname;
  } catch {
    return null;
  }
  const slug = path.split("/").filter(Boolean).pop() ?? "";
  return /^[a-z0-9][a-z0-9-]*$/i.test(slug) ? slug : null;
}

export function watchHref(episodeId: string) {
  const slug = oploverzSlug(episodeId);
  return slug ? `/movie/${slug}` : `/watch/${episodeId}`;
}
