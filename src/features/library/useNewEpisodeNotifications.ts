import { useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { isPermissionGranted, requestPermission } from "@tauri-apps/plugin-notification";
import { oploverzSlug } from "../../services/api/ids";
import { otakudesuBaseUrl } from "../../services/api/sources";
import { isAndroid } from "../update/useAppUpdate";
import { markEpisodesNotified, useLibrary } from "./store";
import { useFavoriteUpdates } from "./useFavoriteUpdates";

async function notify(messages: { title: string; body: string }[]) {
  // Izin baru diminta saat benar-benar ada episode baru, bukan saat aplikasi dibuka.
  const granted = (await isPermissionGranted()) || (await requestPermission()) === "granted";
  // Lewat perintah Rust sendiri (lihat show_notification di lib.rs), bukan sendNotification plugin.
  if (granted) for (const message of messages) await invoke("show_notification", message);
}

// Notifikasi sistem untuk episode baru anime favorit (dipasang sekali di AppLayout).
// Desktop: diperiksa di sini selama aplikasi berjalan. Android: EpisodeCheckWorker (native) memeriksa di latar belakang,
// juga saat aplikasi tertutup; di sini hanya daftar favoritnya yang disimpan, supaya notifikasi tidak dobel.
export function useNewEpisodeNotifications() {
  const { favorites } = useLibrary();
  const updates = useFavoriteUpdates(!isAndroid);

  const watchlist = JSON.stringify({
    baseUrl: otakudesuBaseUrl(),
    favorites: favorites
      .filter(({ animeId }) => oploverzSlug(animeId) === null)
      .map(({ animeId, title, seenEpisodeCount }) => ({ animeId, title, seenEpisodeCount })),
  });
  useEffect(() => {
    if (!isAndroid) return;
    invoke("save_watchlist", { json: watchlist }).catch(() => {});
  }, [watchlist]);

  // Izin notifikasi (Android 13+) hanya bisa diminta dari aplikasi, bukan dari worker. Diminta saat favorit
  // pertama ada (atau aplikasi dibuka dengan favorit), bukan setiap daftar berubah.
  const hasFavorites = favorites.length > 0;
  useEffect(() => {
    if (!isAndroid || !hasFavorites) return;
    isPermissionGranted()
      .then((granted) => (granted ? null : requestPermission()))
      .catch(() => {});
  }, [hasFavorites]);

  const pending = favorites.flatMap((favorite) => {
    const newCount = updates.get(favorite.animeId);
    if (!newCount || favorite.seenEpisodeCount === null) return [];
    const total = favorite.seenEpisodeCount + newCount;
    return total > (favorite.notifiedEpisodeCount ?? 0) ? [{ favorite, newCount, total }] : [];
  });
  const pendingKey = pending.map((p) => `${p.favorite.animeId}:${p.total}`).join();

  useEffect(() => {
    if (isAndroid || pending.length === 0) return;
    // Dicatat dulu sebelum mengirim, supaya render berikutnya tidak mengirim notifikasi yang sama.
    markEpisodesNotified(new Map(pending.map((p) => [p.favorite.animeId, p.total])));
    notify(
      pending.map(({ favorite, newCount }) => ({
        title: favorite.title,
        body: newCount === 1 ? "1 episode baru sudah rilis" : `${newCount} episode baru sudah rilis`,
      })),
    ).catch(() => {});
  }, [pendingKey]);
}
