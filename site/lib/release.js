// Rilis terbaru dibaca dari latest.json milik updater (lewat github.com, bukan API, jadi tanpa batas permintaan).
// Alamat GitHub hanya dipakai di server ini; pengunjung hanya melihat alamat situs.
const REPO = "FebrielMD/animeku";

export async function latestVersion() {
  const response = await fetch(`https://github.com/${REPO}/releases/latest/download/latest.json`, {
    cf: { cacheTtl: 300, cacheEverything: true },
  });
  if (!response.ok) throw new Error(`latest.json ${response.status}`);
  const data = await response.json();
  return { version: String(data.version), date: data.pub_date ?? null };
}

export const FILES = {
  android: { name: (v) => `Wibawang_${v}_android.apk`, type: "application/vnd.android.package-archive" },
  windows: { name: (v) => `Wibawang_${v}_x64-setup.exe`, type: "application/vnd.microsoft.portable-executable" },
  "mac-arm": { name: (v) => `Wibawang_${v}_aarch64.dmg`, type: "application/x-apple-diskimage" },
  "mac-intel": { name: (v) => `Wibawang_${v}_x64.dmg`, type: "application/x-apple-diskimage" },
  deb: { name: (v) => `Wibawang_${v}_amd64.deb`, type: "application/vnd.debian.binary-package" },
  rpm: { name: (v) => `Wibawang-${v}-1.x86_64.rpm`, type: "application/x-rpm" },
  appimage: { name: (v) => `Wibawang_${v}_amd64.AppImage`, type: "application/octet-stream" },
};

export const assetUrl = (version, name) => `https://github.com/${REPO}/releases/download/v${version}/${name}`;
