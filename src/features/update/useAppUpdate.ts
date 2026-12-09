import { useQuery } from "@tanstack/react-query";
import { fetch } from "@tauri-apps/plugin-http";
import { openUrl } from "@tauri-apps/plugin-opener";
import { relaunch } from "@tauri-apps/plugin-process";
import { check } from "@tauri-apps/plugin-updater";
import { version } from "../../../package.json";

// Versi aplikasi = versi package.json (tauri.conf.json membacanya dari sana).
export const APP_VERSION = version;

const LATEST_RELEASE_URL = "https://api.github.com/repos/Bilzebubb/animeku/releases/latest";
// shortcut: Android dikenali dari user agent; pakai plugin-os kalau nanti iOS ikut dirilis.
export const isAndroid = /Android/i.test(navigator.userAgent);

export interface AppUpdate {
  version: string;
  // Desktop: unduh, pasang, lalu mulai ulang. Android: buka link APK di browser.
  install: () => Promise<void>;
}

// "v0.10.0" lebih baru dari "0.9.1"; versi yang tidak berbentuk angka (mis. beta) dianggap tidak lebih baru.
export function isNewerVersion(candidate: string, current: string): boolean {
  const a = candidate.replace(/^v/, "").split(".").map(Number);
  const b = current.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  }
  return false;
}

async function checkDesktop(): Promise<AppUpdate | null> {
  let update;
  try {
    update = await check();
  } catch (error) {
    // shortcut: dikenali dari teks error plugin (2.x); muncul kalau latest.json belum ada (belum ada rilis yang di-Publish).
    if (String(error).includes("valid release JSON")) return null;
    throw error;
  }
  if (!update) return null;
  return {
    version: update.version,
    install: async () => {
      await update.downloadAndInstall();
      await relaunch();
    },
  };
}

// Unduhan APK lewat situs Wibawang, supaya pengguna tidak melihat alamat GitHub; situs selalu memberi rilis terbaru.
const APK_DOWNLOAD_URL = "https://wibawang.pages.dev/download/android";

// Plugin updater tidak mendukung Android: cek rilis terbaru di GitHub, lalu buka unduhan APK-nya di browser.
async function checkAndroid(): Promise<AppUpdate | null> {
  const response = await fetch(LATEST_RELEASE_URL, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "Wibawang" },
  });
  if (response.status === 404) return null; // belum ada rilis
  if (!response.ok) throw new Error(`GitHub mengembalikan error (${response.status}).`);
  const release = (await response.json()) as {
    tag_name?: string;
    assets?: { name?: string; browser_download_url?: string }[];
  };
  // Rilis tanpa APK (build Android gagal) tidak ditawarkan.
  const hasApk = release.assets?.some((asset) => asset.name?.endsWith(".apk"));
  if (!release.tag_name || !hasApk || !isNewerVersion(release.tag_name, APP_VERSION)) return null;
  return { version: release.tag_name.replace(/^v/, ""), install: () => openUrl(APK_DOWNLOAD_URL) };
}

// Dicek sekali saat aplikasi dibuka; Settings bisa mengecek ulang lewat refetch.
export function useAppUpdate() {
  return useQuery({
    queryKey: ["app-update"],
    queryFn: () => (isAndroid ? checkAndroid() : checkDesktop()),
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
  });
}
