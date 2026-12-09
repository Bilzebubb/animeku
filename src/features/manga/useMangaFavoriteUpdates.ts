import { useEffect } from "react";
import { useQueries } from "@tanstack/react-query";
import { markChaptersSeen, useLibrary } from "../library/store";
import { mangaDetailQuery } from "./useManga";

const POLL_MS = 30 * 60 * 1000;

// Jumlah chapter baru per manga favorit (mangaId -> jumlah), dari detail yang sama dengan halaman manga.
// shortcut: satu permintaan detail per favorit, sama seperti anime; cari cara lain kalau favorit sampai ratusan.
// poll: periksa ulang berkala, juga saat jendela diminimalkan (dipakai pengirim notifikasi).
export function useMangaFavoriteUpdates(poll = false): Map<string, number> {
  const favorites = useLibrary().mangaFavorites;
  const details = useQueries({
    queries: favorites.map((favorite) => ({
      ...mangaDetailQuery(favorite.mangaId),
      ...(poll && { refetchInterval: POLL_MS, refetchIntervalInBackground: true }),
    })),
  });

  const updates = new Map<string, number>();
  const baselines: [string, number][] = [];
  favorites.forEach((favorite, index) => {
    const count = details[index]?.data?.chapters.length;
    if (count === undefined) return;
    // Favorit tanpa catatan: jumlah sekarang jadi titik awal, bukan dianggap baru.
    if (favorite.seenChapterCount === null) baselines.push([favorite.mangaId, count]);
    else if (count > favorite.seenChapterCount) updates.set(favorite.mangaId, count - favorite.seenChapterCount);
  });

  const baselineKey = baselines.map(([id, count]) => `${id}:${count}`).join();
  useEffect(() => {
    baselines.forEach(([id, count]) => markChaptersSeen(id, count));
  }, [baselineKey]);

  return updates;
}
