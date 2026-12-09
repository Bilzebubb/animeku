// Pemeriksaan alamat dari luar (HTML sumber, file remote, localStorage). Tanpa import supaya bisa dites langsung dengan Node.

// Alamat dari HTML sumber yang akan dimuat di iframe: hanya http(s). `javascript:` di iframe ber-allow-same-origin
// berjalan sebagai bagian aplikasi (akses penuh ke API Tauri). Alamat relatif (`//host/...`) dilengkapi dari `base`.
export function webUrl(src: string | null | undefined, base: string): string | null {
  if (!src) return null;
  try {
    const url = new URL(src, base);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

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
