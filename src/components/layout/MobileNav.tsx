import { Link, NavLink } from "react-router";
import { Info, Settings } from "lucide-react";
import { navItems } from "./Sidebar";

// Di layar sempit sidebar disembunyikan: menu utama pindah ke bar bawah, Settings & About ke header.
const bottomItems = ["/", "/search", "/schedule", "/history", "/favorites"].map(
  (to) => navItems.find((item) => item.to === to)!,
);

// Label pendek supaya muat di bar bawah.
const shortLabels: Record<string, string> = {
  "/schedule": "Jadwal",
  "/history": "Riwayat",
  "/favorites": "Favorit",
};

const iconLinkClass =
  "rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-violet-400";

export function MobileHeader() {
  return (
    <header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/50 px-4 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] md:hidden">
      <Link
        to="/"
        className="rounded text-lg font-bold text-violet-400 focus-visible:outline-2 focus-visible:outline-violet-400"
      >
        Animeku
      </Link>
      <div className="flex gap-1">
        <NavLink to="/settings" aria-label="Settings" className={iconLinkClass}>
          <Settings size={20} aria-hidden="true" />
        </NavLink>
        <NavLink to="/about" aria-label="About" className={iconLinkClass}>
          <Info size={20} aria-hidden="true" />
        </NavLink>
      </div>
    </header>
  );
}

export function MobileNav() {
  return (
    <nav
      aria-label="Navigasi utama"
      className="grid grid-cols-5 border-t border-zinc-800 bg-zinc-900 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {bottomItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            [
              "flex flex-col items-center gap-1 py-2 text-[11px] font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-violet-400",
              isActive ? "text-violet-300" : "text-zinc-400",
            ].join(" ")
          }
        >
          <Icon size={22} aria-hidden="true" />
          {shortLabels[to] ?? label}
        </NavLink>
      ))}
    </nav>
  );
}
