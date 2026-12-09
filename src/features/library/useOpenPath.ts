import { useEffect } from "react";
import { useNavigate } from "react-router";
import { listen } from "@tauri-apps/api/event";

declare global {
  interface Window {
    // Dipanggil MainActivity.kt saat notifikasi Android diketuk; true = sudah dibuka.
    __wibOpenPath?: (path: string) => boolean;
  }
}

// Hanya halaman di dalam aplikasi (mis. /manga/<id>), bukan URL lain.
const isAppPath = (path: unknown): path is string =>
  typeof path === "string" && /^\/[a-z0-9/_:.-]*$/i.test(path) && !path.startsWith("//");

// Notifikasi diketuk/diklik: buka halaman anime/komiknya (dipasang sekali di AppLayout).
// Windows: event "open-path" dari show_notification (lib.rs). Android: MainActivity memanggil window.__wibOpenPath.
export function useOpenPath() {
  const navigate = useNavigate();
  useEffect(() => {
    window.__wibOpenPath = (path) => {
      if (!isAppPath(path)) return false;
      navigate(path);
      return true;
    };
    const unlisten = listen<string>("open-path", (event) => {
      if (isAppPath(event.payload)) navigate(event.payload);
    });
    return () => {
      delete window.__wibOpenPath;
      unlisten.then((stop) => stop()).catch(() => {});
    };
  }, [navigate]);
}
