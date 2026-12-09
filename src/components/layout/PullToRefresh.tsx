import { useEffect, useState, type RefObject } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { haptic } from "../../nativeFeel";

const THRESHOLD = 64; // jarak tarik (px) untuk menyegarkan
const MAX = 96;

// Tarik ke bawah di puncak halaman untuk mengambil ulang data halaman yang terbuka (layar sentuh saja).
// Komponen terpisah supaya hanya indikator ini yang dirender ulang selama jari bergerak, bukan seluruh halaman.
export default function PullToRefresh({ target }: { target: RefObject<HTMLElement | null> }) {
  const queryClient = useQueryClient();
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const element = target.current;
    if (!element) return;
    let active = false;
    let busy = false;
    let startX = 0;
    let startY = 0;
    let distance = 0;

    const reset = () => {
      active = false;
      distance = 0;
      setPull(0);
    };
    const onStart = (e: TouchEvent) => {
      if (busy || element.scrollTop > 0 || e.touches.length !== 1) return;
      active = true;
      distance = 0;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };
    const onMove = (e: TouchEvent) => {
      if (!active) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      // Dua jari (zoom), geser ke samping, atau gulir ke atas: bukan tarikan.
      if (e.touches.length > 1 || (distance === 0 && (dy <= 0 || Math.abs(dx) > dy))) return reset();
      const next = Math.min(MAX, Math.max(0, dy * 0.5));
      // Getar sekali saat tarikan cukup jauh: lepas sekarang = segarkan.
      if (distance < THRESHOLD && next >= THRESHOLD) haptic();
      distance = next;
      setPull(distance);
    };
    const onEnd = async () => {
      if (!active) return;
      active = false;
      if (distance < THRESHOLD) return reset();
      busy = true;
      setRefreshing(true);
      setPull(THRESHOLD);
      // Tampil sebentar walau data cepat datang, supaya terlihat ada yang terjadi.
      await Promise.all([queryClient.refetchQueries({ type: "active" }), new Promise((r) => setTimeout(r, 600))]);
      busy = false;
      setRefreshing(false);
      reset();
    };

    element.addEventListener("touchstart", onStart, { passive: true });
    element.addEventListener("touchmove", onMove, { passive: true });
    element.addEventListener("touchend", onEnd);
    element.addEventListener("touchcancel", reset);
    return () => {
      element.removeEventListener("touchstart", onStart);
      element.removeEventListener("touchmove", onMove);
      element.removeEventListener("touchend", onEnd);
      element.removeEventListener("touchcancel", reset);
    };
  }, [target, queryClient]);

  const dragging = pull > 0 && !refreshing;
  return (
    <div className="pointer-events-none sticky top-0 z-20 flex h-0 justify-center" aria-hidden={!refreshing}>
      <span
        role={refreshing ? "status" : undefined}
        aria-label={refreshing ? "Menyegarkan" : undefined}
        className={`grid size-10 place-items-center rounded-full border border-line bg-panel text-accent shadow-[0_6px_18px_rgb(0_0_0/0.45)] ${dragging ? "" : "transition-[translate,opacity] duration-200"}`}
        style={{ translate: `0 ${pull - 44}px`, opacity: Math.min(1, pull / THRESHOLD) }}
      >
        <RefreshCw
          size={18}
          className={refreshing ? "animate-spin" : ""}
          style={refreshing ? undefined : { rotate: `${pull * 4}deg` }}
        />
      </span>
    </div>
  );
}
