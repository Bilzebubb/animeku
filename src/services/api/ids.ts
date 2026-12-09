// Movie dari oploverz memakai id "oploverz:<slug>" (juga di favorit & riwayat), supaya tidak bentrok dengan id otakudesu
// dan tautannya ke halaman movie, bukan halaman anime otakudesu. Untuk movie, id episode = id movie.
const OPLOVERZ = "oploverz:";

export const oploverzId = (slug: string) => `${OPLOVERZ}${slug}`;
export const oploverzSlug = (id: string) => (id.startsWith(OPLOVERZ) ? id.slice(OPLOVERZ.length) : null);

export function animeHref(animeId: string) {
  const slug = oploverzSlug(animeId);
  return slug ? `/movie/${slug}` : `/anime/${animeId}`;
}

export function watchHref(episodeId: string) {
  const slug = oploverzSlug(episodeId);
  return slug ? `/movie/${slug}` : `/watch/${episodeId}`;
}
