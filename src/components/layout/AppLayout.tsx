import { useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router";
import Sidebar from "./Sidebar";
import { MobileHeader, MobileNav } from "./MobileNav";
import UpdateBanner from "../common/UpdateBanner";
import { useNewEpisodeNotifications } from "../../features/library/useNewEpisodeNotifications";

export default function AppLayout() {
  useNewEpisodeNotifications();
  // Pindah halaman: mulai dari atas. Layout effect berjalan sebelum efek halaman, jadi halaman yang
  // memulihkan posisinya sendiri (halaman baca) tetap menang.
  const main = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    main.current?.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="flex h-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />
        <UpdateBanner />
        <main ref={main} className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pt-5 pb-10 md:px-8 md:pt-8 lg:px-10">
          <div className="mx-auto max-w-[1920px]">
            <Outlet />
          </div>
        </main>
        <MobileNav />
      </div>
    </div>
  );
}
