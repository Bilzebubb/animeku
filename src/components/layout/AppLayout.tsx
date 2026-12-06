import { Outlet } from "react-router";
import Sidebar from "./Sidebar";
import { MobileHeader, MobileNav } from "./MobileNav";
import UpdateBanner from "../common/UpdateBanner";
import { useNewEpisodeNotifications } from "../../features/library/useNewEpisodeNotifications";

export default function AppLayout() {
  useNewEpisodeNotifications();
  return (
    <div className="flex h-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />
        <UpdateBanner />
        <main className="min-w-0 flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
        <MobileNav />
      </div>
    </div>
  );
}
