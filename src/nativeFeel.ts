// Mematikan kebiasaan browser yang membuat aplikasi terasa seperti situs web.

const viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
const BASE = "width=device-width, initial-scale=1.0, viewport-fit=cover";

/** Zoom dua jari hanya untuk halaman baca komik; kembalikan fungsi untuk mematikannya lagi. */
export function allowPinchZoom(): () => void {
  viewport?.setAttribute("content", BASE);
  return () => viewport?.setAttribute("content", `${BASE}, maximum-scale=1, user-scalable=no`);
}

/** Getaran singkat sebagai umpan balik sentuhan (Android); diam saja di perangkat tanpa getar. */
export function haptic(ms = 12) {
  navigator.vibrate?.(ms);
}

function isEditable(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA)$/.test(target.tagName));
}

export function installNativeFeel() {
  allowPinchZoom()();

  // Saat dev tetap boleh: klik kanan → Periksa, F5 untuk memuat ulang.
  if (import.meta.env.DEV) return;

  // Menu klik kanan browser (Kembali, Muat ulang, Periksa). Isian teks tetap punya menu tempel.
  // Penanda episode/chapter memakai onContextMenu React sendiri, jadi tetap jalan.
  document.addEventListener("contextmenu", (e) => {
    if (!isEditable(e.target) && !window.getSelection()?.toString()) e.preventDefault();
  });

  // Pintasan browser: muat ulang, cetak, cari di halaman, lihat sumber, simpan, zoom.
  document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;
    if (key === "f5" || key === "f7" || key === "f3" || (ctrl && ["r", "p", "f", "g", "u", "s", "j", "=", "+", "-", "0"].includes(key))) {
      e.preventDefault();
    }
  });
  document.addEventListener("wheel", (e) => e.ctrlKey && e.preventDefault(), { passive: false });
}
