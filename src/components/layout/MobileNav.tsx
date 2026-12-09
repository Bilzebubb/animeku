import { useEffect, useRef, type RefObject } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { Settings } from "lucide-react";
import { BrandMark, navItems, UpdatesBadge, useNavActive } from "./Sidebar";

// Di layar sempit sidebar disembunyikan: menu utama pindah ke bar bawah, Pengaturan ke header.
const bottomItems = ["/", "/manga", "/schedule", "/history", "/favorites"].map(
  (to) => navItems.find((item) => item.to === to)!,
);

// Geser ke kiri/kanan di halaman tab bawah (layar sempit) membuka tab berikutnya/sebelumnya.
// Tidak berlaku di halaman lain, dari tepi layar (gestur Kembali sistem), atau di dalam baris yang bisa digulir ke samping.
export function useSwipeTabs(target: RefObject<HTMLElement | null>) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const current = useRef(pathname);
  current.current = pathname;

  useEffect(() => {
    const element = target.current;
    if (!element) return;
    const narrow = window.matchMedia("(max-width: 767px)");
    let start: { x: number; y: number; time: number } | null = null;

    const scrollsSideways = (node: EventTarget | null) => {
      for (let el = node instanceof Element ? node : null; el && el !== element; el = el.parentElement) {
        const overflow = getComputedStyle(el).overflowX;
        if ((overflow === "auto" || overflow === "scroll") && el.scrollWidth > el.clientWidth) return true;
        if (el.matches("input, textarea, video, iframe, dialog")) return true;
      }
      return false;
    };
    const onStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      const edge = 24;
      start =
        narrow.matches &&
        e.touches.length === 1 &&
        touch.clientX > edge &&
        touch.clientX < window.innerWidth - edge &&
        !scrollsSideways(e.target)
          ? { x: touch.clientX, y: touch.clientY, time: e.timeStamp }
          : null;
    };
    const onMove = (e: TouchEvent) => {
      if (e.touches.length > 1) start = null;
    };
    const onEnd = (e: TouchEvent) => {
      if (!start) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      const quick = e.timeStamp - start.time < 700;
      start = null;
      if (!quick || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return;
      const index = bottomItems.findIndex((item) => item.to === current.current);
      const next = bottomItems[index + (dx < 0 ? 1 : -1)];
      if (index < 0 || !next) return;
      navigate(next.to, { state: { swipe: dx < 0 ? "next" : "previous" } });
    };

    element.addEventListener("touchstart", onStart, { passive: true });
    element.addEventListener("touchmove", onMove, { passive: true });
    element.addEventListener("touchend", onEnd);
    return () => {
      element.removeEventListener("touchstart", onStart);
      element.removeEventListener("touchmove", onMove);
      element.removeEventListener("touchend", onEnd);
    };
  }, [target, navigate]);
}

// Label pendek supaya muat di bar bawah.
const shortLabels: Record<string, string> = {
  "/schedule": "Jadwal",
};

export function MobileHeader() {
  return (
    <header className="flex items-center justify-between border-b border-line bg-rail px-4 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 md:hidden">
      <Link to="/" className="flex items-center gap-2 rounded-lg text-lg font-extrabold tracking-tight">
        <BrandMark />
        Wibawang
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

// Gembungan "cair" di tepi atas bar yang mengikuti tab aktif. Digerakkan pegas lewat requestAnimationFrame
// dan ditulis langsung ke DOM (tanpa render React per frame). Makin cepat bergerak, makin lebar dan pipih.
const HUMP_WIDTH = 118;
const HUMP_HEIGHT = 24;
const BLOB = 46; // diameter bulatan

function LiquidBulge({ index, count }: { index: number; count: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const fill = useRef<SVGPathElement>(null);
  const edge = useRef<SVGPathElement>(null);
  const blob = useRef<HTMLSpanElement>(null);
  const target = useRef({ index, count });
  target.current = { index, count };
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = Math.max(0, target.current.index);
    let x = start; // posisi dalam satuan tab
    let v = 0;
    let shown = target.current.index >= 0 ? 1 : 0; // 0 = mengempis (halaman tanpa tab bawah)
    let width = svg.current?.clientWidth ?? 0;
    let frame = 0;
    let last = 0;

    const draw = () => {
      const { count } = target.current;
      const stretch = Math.min(0.45, Math.abs(v) * 0.05);
      const cx = ((x + 0.5) * width) / count;
      const w = HUMP_WIDTH * (1 + stretch * 1.3);
      const h = HUMP_HEIGHT * (1 - stretch * 0.7) * shown;
      const top = HUMP_HEIGHT; // garis dasar bar di dalam SVG
      const y = top - h;
      const line = `M0 ${top} L${cx - w / 2} ${top} C${cx - w / 4} ${top} ${cx - w / 4.5} ${y} ${cx} ${y} C${cx + w / 4.5} ${y} ${cx + w / 4} ${top} ${cx + w / 2} ${top} L${width} ${top}`;
      edge.current?.setAttribute("d", line);
      fill.current?.setAttribute("d", `${line} L${width} ${top + 2} L0 ${top + 2} Z`);
      if (blob.current) {
        blob.current.style.translate = `${cx - BLOB / 2}px ${stretch * 8}px`;
        blob.current.style.scale = `${(1 + stretch) * shown} ${(1 - stretch * 0.5) * shown}`;
      }
    };

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      const goal = target.current.index;
      const goalShown = goal >= 0 ? 1 : 0;
      if (goal >= 0) {
        const accel = 300 * (goal - x) - 24 * v; // pegas: kaku 300, redaman 24 (sedikit memantul)
        v += accel * dt;
        x += v * dt;
      }
      shown += (goalShown - shown) * Math.min(1, dt * 14);
      draw();
      const settled = (goal < 0 || (Math.abs(goal - x) < 0.001 && Math.abs(v) < 0.01)) && Math.abs(goalShown - shown) < 0.01;
      if (settled) {
        if (goal >= 0) x = goal;
        v = 0;
        shown = goalShown;
        draw();
        frame = 0;
      } else frame = requestAnimationFrame(step);
    };

    kick.current = () => {
      if (reduced) {
        if (target.current.index >= 0) x = target.current.index;
        shown = target.current.index >= 0 ? 1 : 0;
        v = 0;
        return draw();
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };

    const observer = new ResizeObserver(() => {
      width = svg.current?.clientWidth ?? 0;
      draw();
    });
    if (svg.current) observer.observe(svg.current);
    draw();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => kick.current(), [index, count]);

  return (
    <>
      <svg
        ref={svg}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 w-full overflow-visible"
        style={{ top: -HUMP_HEIGHT, height: HUMP_HEIGHT + 2 }}
      >
        <path ref={fill} className="fill-rail" />
        <path ref={edge} className="fill-none stroke-line" strokeWidth={1} />
      </svg>
      <span
        ref={blob}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 rounded-full bg-accent shadow-[0_6px_16px_rgb(255_90_54/0.35)]"
        style={{ top: -BLOB / 2 + 2, width: BLOB, height: BLOB, transformOrigin: "center" }}
      />
    </>
  );
}

export function MobileNav() {
  const isNavActive = useNavActive();
  const activeIndex = bottomItems.findIndex((item) => isNavActive(item));
  return (
    <nav
      aria-label="Navigasi utama"
      className="relative z-10 grid grid-cols-5 bg-rail pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <LiquidBulge index={activeIndex} count={bottomItems.length} />
      {bottomItems.map((item) => {
        const { to, label, icon: Icon } = item;
        const isActive = isNavActive(item);
        return (
          <Link
            key={to}
            to={to}
            aria-current={isActive ? "page" : undefined}
            className={[
              "relative flex flex-col items-center gap-1 pt-2 pb-1.5 text-[11px] font-semibold focus-visible:-outline-offset-2",
              isActive ? "text-ink" : "text-faint",
            ].join(" ")}
          >
            {/* Ikon tab aktif naik ke dalam bulatan, sedikit tertunda supaya bulatannya sampai dulu. */}
            <span
              className={`relative grid h-7 w-12 place-items-center transition-[translate,color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isActive ? "-translate-y-[21px] text-on-accent delay-150 motion-reduce:delay-0" : ""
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
