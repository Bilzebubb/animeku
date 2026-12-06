import { fetch } from "@tauri-apps/plugin-http";

// Domain otakudesu sering berganti. Domain terbaru dibaca dari sources.json di repo GitHub,
// jadi kalau domain pindah cukup ubah file itu (tanpa rilis aplikasi baru).
const SOURCES_URL = "https://raw.githubusercontent.com/FebrielMD/animeku/main/sources.json";
const STORAGE_KEY = "animeku:otakudesu-domain";
const DEFAULT_OTAKUDESU = "https://otakudesu.blog";

// Origin https dari nilai luar (file remote / localStorage); null kalau tidak valid.
export function parseOrigin(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}

// Domain dari pembaruan terakhir dipakai sejak awal, sebelum sources.json selesai diambil.
let otakudesu = parseOrigin(localStorage.getItem(STORAGE_KEY)) ?? DEFAULT_OTAKUDESU;

export const otakudesuBaseUrl = () => otakudesu;
export const otakudesuAjaxUrl = () => `${otakudesu}/wp-admin/admin-ajax.php`;

// true kalau domain berubah, supaya data yang sudah dimuat diambil ulang. Gagal → tetap pakai domain sekarang.
export async function refreshSources(): Promise<boolean> {
  try {
    const response = await fetch(SOURCES_URL);
    if (!response.ok) return false;
    const next = parseOrigin((await response.json())?.otakudesu);
    if (!next || next === otakudesu) return false;
    otakudesu = next;
    localStorage.setItem(STORAGE_KEY, next);
    return true;
  } catch {
    return false;
  }
}
