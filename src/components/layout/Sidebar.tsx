import { Link, NavLink } from "react-router";
import {
  CalendarDays,
  Compass,
  Heart,
  History,
  Home,
  Info,
  Search,
  Settings,
} from "lucide-react";

export const navItems = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/search", label: "Search", icon: Search },
  { to: "/discover", label: "Discover Anime", icon: Compass },
  { to: "/schedule", label: "Release Schedule", icon: CalendarDays },
  { to: "/history", label: "Watch History", icon: History },
  { to: "/favorites", label: "Favorites", icon: Heart },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/about", label: "About", icon: Info },
];

export default function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-zinc-800 bg-zinc-900/50 p-4 md:flex">
      <Link
        to="/"
        className="mb-6 px-2 text-lg font-bold text-violet-400 focus-visible:outline-2 focus-visible:outline-violet-400 rounded"
      >
        Animeku
      </Link>

      <nav aria-label="Navigasi utama" className="flex flex-col gap-1">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                "focus-visible:outline-2 focus-visible:outline-violet-400",
                isActive
                  ? "bg-violet-500/15 text-violet-300"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100",
              ].join(" ")
            }
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto px-2 text-xs font-medium text-zinc-400">
        0.1.0
      </div>
    </aside>
  );
}
