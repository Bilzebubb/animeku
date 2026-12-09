import { useEffect } from "react";
import { useQueries } from "@tanstack/react-query";
import { animeDetailQuery } from "../anime/useAnimeDetail";
import { oploverzSlug } from "../../services/api/ids";
import { markEpisodesSeen, useLibrary } from "./store";

const POLL_MS = 30 * 60 * 1000;

// Jumlah episode baru per anime favorit (animeId -> jumlah), dari detail anime yang sama dengan halaman detail.
// shortcut: satu permintaan detail per favorit; kalau favorit sampai ratusan, pakai daftar ongoing/jadwal sebagai gantinya.
// poll: periksa ulang berkala, juga saat jendela diminimalkan (dipakai pengirim notifikasi).
export function useFavoriteUpdates(poll = false): Map<string, number> {
  // Movie oploverz tidak punya episode baru.
  const favorites = useLibrary().favorites.filter((favorite) => oploverzSlug(favorite.animeId) === null);
  const details = useQueries({
    queries: favorites.map((favorite) => ({
      ...animeDetailQuery(favorite.animeId),
      ...(poll && { refetchInterval: POLL_MS, refetchIntervalInBackground: true }),
    })),
  });

  const updates = new Map<string, number>();
  const baselines: [string, number][] = [];
  favorites.forEach((favorite, index) => {
    const count = details[index]?.data?.episodes.length;
    if (count === undefined) return;
    // Favorit lama tanpa catatan: jadikan jumlah sekarang sebagai titik awal, bukan dianggap baru.
    if (favorite.seenEpisodeCount === null) baselines.push([favorite.animeId, count]);
    else if (count > favorite.seenEpisodeCount) updates.set(favorite.animeId, count - favorite.seenEpisodeCount);
  });

  const baselineKey = baselines.map(([id, count]) => `${id}:${count}`).join();
  useEffect(() => {
    baselines.forEach(([id, count]) => markEpisodesSeen(id, count));
  }, [baselineKey]);

  return updates;
}
