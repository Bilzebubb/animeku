import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router";
import Sidebar, { navItems } from "./Sidebar";
import PullToRefresh from "./PullToRefresh";
import { MobileHeader, MobileNav, useSwipeTabs } from "./MobileNav";
import UpdateBanner from "../common/UpdateBanner";
import { useNewEpisodeNotifications } from "../../features/library/useNewEpisodeNotifications";
import { useOpenPath } from "../../features/library/useOpenPath";

// Posisi gulir <main> per entri riwayat: Kembali memulihkannya, pindah ke halaman lain mulai dari atas.
// Layout effect berjalan sebelum efek halaman, jadi halaman yang memulihkan posisinya sendiri (halaman baca) tetap menang.
// shortcut: posisi hanya diingat selama aplikasi terbuka, simpan ke sessionStorage kalau perlu bertahan setelah dimuat ulang.
function useScrollRestoration(main: RefObject<HTMLElement | null>) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const currentKey = useRef(location.key);
  const lastPathname = useRef(location.pathname);

  useEffect(() => {
    const element = main.current;
    if (!element) return;
    const onScroll = () => positions.current.set(currentKey.current, element.scrollTop);
    element.addEventListener("scroll", onScroll, { passive: true });
    return () => element.removeEventListener("scroll", onScroll);
  }, [main]);

  useLayoutEffect(() => {
    currentKey.current = location.key;
    const pathnameChanged = lastPathname.current !== location.pathname;
    lastPathname.current = location.pathname;
    const element = main.current;
    if (!element) return;
    const saved = navigationType === "POP" ? positions.current.get(location.key) : undefined;
    if (saved === undefined) {
      if (pathnameChanged) element.scrollTo({ top: 0 });
      return;
    }
    // Isi yang belum termuat penuh bisa membuat halaman terlalu pendek: coba lagi sampai ~1 detik.
    let frame = 0;
    let tries = 0;
    const restore = () => {
      element.scrollTo({ top: saved });
      if (Math.abs(element.scrollTop - saved) > 1 && ++tries < 60) frame = requestAnimationFrame(restore);
    };
    restore();
    return () => cancelAnimationFrame(frame);
  }, [location.key]);
}

const topLevel = new Set(navItems.map((item) => item.to));

// Animasi masuk halaman: maju bergeser dari kanan, Kembali dari kiri, antar-menu utama cukup memudar.
// Dipilih sekali per pathname dan disimpan, supaya render ulang (data datang) tidak memotong animasinya.
// Kelas hanya berlaku saat elemen halaman dibuat (key = pathname).
function usePageTransition() {
  const { pathname, state } = useLocation();
  const swipe = (state as { swipe?: string } | null)?.swipe;
  const navigationType = useNavigationType();
  const page = useRef({ pathname, className: "" });
  const from = page.current.pathname;
  if (from !== pathname) {
    const className =
      swipe === "next"
        ? "page-from-right"
        : swipe === "previous"
          ? "page-from-left"
          : topLevel.has(from) && topLevel.has(pathname)
            ? "page-fade"
        : navigationType === "POP"
          ? "page-from-left"
          : "page-from-right";
    page.current = { pathname, className };
  }
  return page.current.className;
}

export default function AppLayout() {
  useNewEpisodeNotifications();
  useOpenPath();
  const main = useRef<HTMLElement>(null);
  useScrollRestoration(main);
  useSwipeTabs(main);
  const { pathname } = useLocation();
  const transition = usePageTransition();
  return (
    <div className="flex h-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />
        <UpdateBanner />
        <main ref={main} className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-none px-4 pt-5 pb-10 md:px-8 md:pt-8 lg:px-10">
          <PullToRefresh target={main} />
          <div key={pathname} className={`mx-auto max-w-[1920px] ${transition}`}>
            <Outlet />
          </div>
        </main>
        <MobileNav />
      </div>
    </div>
  );
}
