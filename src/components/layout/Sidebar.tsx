import { Link, NavLink } from "react-router";
import {
  BookOpen,
  CalendarDays,
  Heart,
  History,
  Home,
  Settings,
} from "lucide-react";
import { useFavoriteUpdates } from "../../features/library/useFavoriteUpdates";
import { useMangaFavoriteUpdates } from "../../features/manga/useMangaFavoriteUpdates";
import { APP_VERSION } from "../../features/update/useAppUpdate";

export const navItems = [
  { to: "/", label: "Beranda", icon: Home, end: true },
  { to: "/manga", label: "Manga", icon: BookOpen },
  { to: "/schedule", label: "Jadwal rilis", icon: CalendarDays },
  { to: "/history", label: "Riwayat", icon: History },
  { to: "/favorites", label: "Favorit", icon: Heart },
  { to: "/settings", label: "Pengaturan", icon: Settings },
];

// Jumlah favorit (anime dan manga) yang punya episode/chapter baru, ditempel di menu Favorit.
export function UpdatesBadge({ className = "" }: { className?: string }) {
  const count = useFavoriteUpdates().size + useMangaFavoriteUpdates().size;
  if (count === 0) return null;
  return (
    <span
      aria-label={`${count} favorit punya episode atau chapter baru`}
      className={`min-w-5 rounded-md bg-accent px-1.5 text-center text-xs leading-5 font-bold text-on-accent tabular-nums ${className}`}
    >
      {count}
    </span>
  );
}

// Tanda aplikasi: penanda stasiun "W" berwarna jalur.
export function BrandMark() {
  return (
    <span className="grid size-8 place-items-center rounded-lg bg-accent text-base font-extrabold text-on-accent">
      W
    </span>
  );
}

export default function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-rail px-3 pt-5 pb-4 md:flex">
      <Link to="/" className="mb-7 flex items-center gap-2.5 rounded-lg px-2 text-xl font-extrabold tracking-tight">
        <BrandMark />
        WiBilzebub
      </Link>

      <nav aria-label="Navigasi utama" className="flex flex-col gap-0.5">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                "group flex h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] font-medium transition-colors duration-150",
                isActive ? "bg-raised text-ink" : "text-muted hover:bg-panel hover:text-ink",
              ].join(" ")
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={19}
                  aria-hidden="true"
                  className={isActive ? "text-accent" : undefined}
                  strokeWidth={isActive ? 2.4 : 2}
                />
                {label}
                {to === "/favorites" && <UpdatesBadge className="ml-auto" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto px-3 text-xs font-medium text-faint tabular-nums">Versi {APP_VERSION}</div>
    </aside>
  );
}
