// Filedon: halaman embed (Inertia) menyimpan URL MP4 bertanda tangan di atribut data-page (berlaku 1 jam).
export const isFiledonEmbed = (url: string) => {
  try {
    return new URL(url).hostname.endsWith("filedon.co");
  } catch {
    return false;
  }
};

export function parseFiledonVideo(doc: Document): string | null {
  try {
    const page = JSON.parse(doc.querySelector("[data-page]")?.getAttribute("data-page") ?? "null");
    const url = page?.props?.url;
    const mime = page?.props?.files?.mime_type;
    if (typeof url !== "string" || !url.startsWith("https://")) return null;
    // Hanya MP4 yang pasti bisa diputar elemen <video> di semua platform.
    if (typeof mime === "string" && mime !== "video/mp4") return null;
    return url;
  } catch {
    return null;
  }
}
