import { Link, NavLink } from "react-router";
import { Settings } from "lucide-react";
import { BrandMark, navItems, UpdatesBadge, useNavActive } from "./Sidebar";

// Di layar sempit sidebar disembunyikan: menu utama pindah ke bar bawah, Pengaturan ke header.
const bottomItems = ["/", "/manga", "/schedule", "/history", "/favorites"].map(
  (to) => navItems.find((item) => item.to === to)!,
);

// Label pendek supaya muat di bar bawah.
const shortLabels: Record<string, string> = {
  "/schedule": "Jadwal",
};

export function MobileHeader() {
  return (
    <header className="flex items-center justify-between border-b border-line bg-rail px-4 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 md:hidden">
      <Link to="/" className="flex items-center gap-2 rounded-lg text-lg font-extrabold tracking-tight">
        <BrandMark />
        WiBilzebub
      </Link>
      <NavLink
        to="/settings"
        aria-label="Pengaturan"
        className={({ isActive }) =>
          `grid size-10 place-items-center rounded-[10px] transition-colors ${
            isActive ? "bg-raised text-accent" : "text-muted hover:bg-raised hover:text-ink"
          }`
        }
      >
        <Settings size={20} aria-hidden="true" />
      </NavLink>
    </header>
  );
}

export function MobileNav() {
  const isNavActive = useNavActive();
  return (
    <nav
      aria-label="Navigasi utama"
      className="grid grid-cols-5 border-t border-line bg-rail pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {bottomItems.map((item) => {
        const { to, label, icon: Icon } = item;
        const isActive = isNavActive(item);
        return (
          <Link
            key={to}
            to={to}
            aria-current={isActive ? "page" : undefined}
            className={[
              "flex flex-col items-center gap-1 pt-2 pb-1.5 text-[11px] font-semibold focus-visible:-outline-offset-2",
              isActive ? "text-ink" : "text-faint",
            ].join(" ")}
          >
            <span
              className={`relative grid h-7 w-12 place-items-center rounded-full transition-colors ${
                isActive ? "bg-accent-soft text-accent" : ""
              }`}
            >
              <Icon size={21} aria-hidden="true" strokeWidth={isActive ? 2.4 : 2} />
              {to === "/favorites" && <UpdatesBadge className="absolute -top-1 right-0" />}
            </span>
            {shortLabels[to] ?? label}
          </Link>
        );
      })}
    </nav>
  );
}
