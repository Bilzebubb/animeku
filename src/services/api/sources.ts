import { fetch } from "@tauri-apps/plugin-http";
import { parseOrigin, webUrl } from "./url";

// Domain sumber sering berganti. Domain terbaru dibaca dari sources.json di repo GitHub,
// jadi kalau domain pindah cukup ubah file itu (tanpa rilis aplikasi baru).
const SOURCES_URL = "https://raw.githubusercontent.com/Bilzebubb/animeku/main/sources.json";
// otakudesu: sumber utama. oploverz: cadangan di halaman tonton.
// komiku: detail & halaman baca manga. komikuApi: daftar & pencarian manga Komiku.
const DEFAULTS = {
  otakudesu: "https://otakudesu.blog",
  oploverz: "https://oploverz.am",
  komiku: "https://komiku.org",
  komikuApi: "https://api.komiku.org",
};
type Source = keyof typeof DEFAULTS;
const storageKey = (source: Source) => `animeku:${source}-domain`;

// Domain dari pembaruan terakhir dipakai sejak awal, sebelum sources.json selesai diambil.
const domains = Object.fromEntries(
  (Object.keys(DEFAULTS) as Source[]).map((source) => [
    source,
    parseOrigin(localStorage.getItem(storageKey(source))) ?? DEFAULTS[source],
  ]),
) as Record<Source, string>;

export const otakudesuBaseUrl = () => domains.otakudesu;
export const otakudesuAjaxUrl = () => `${domains.otakudesu}/wp-admin/admin-ajax.php`;
export const oploverzBaseUrl = () => domains.oploverz;
export const komikuBaseUrl = () => domains.komiku;
export const komikuApiUrl = () => domains.komikuApi;

// Link donasi (Saweria) juga dari sources.json, supaya bisa diganti atau dimatikan (kosongkan) tanpa rilis.
const DONATE_KEY = "animeku:donate-url";
export const donateUrl = () => localStorage.getItem(DONATE_KEY);

// true kalau ada domain yang berubah, supaya data yang sudah dimuat diambil ulang. Gagal → tetap pakai domain sekarang.
export async function refreshSources(): Promise<boolean> {
  try {
    const response = await fetch(SOURCES_URL);
    if (!response.ok) return false;
    const remote = await response.json();
    // Hanya https: link ini dibuka di browser dari aplikasi.
    const raw = remote?.donate;
    const donate = typeof raw === "string" && raw.startsWith("https://") ? webUrl(raw, raw) : null;
    if (donate) localStorage.setItem(DONATE_KEY, donate);
    else localStorage.removeItem(DONATE_KEY);
    let changed = false;
    for (const source of Object.keys(DEFAULTS) as Source[]) {
      const next = parseOrigin(remote?.[source]);
      if (!next || next === domains[source]) continue;
      domains[source] = next;
      localStorage.setItem(storageKey(source), next);
      changed = true;
    }
    return changed;
  } catch {
    return false;
  }
}
