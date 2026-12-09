import type { EpisodeProgress } from "../../features/library/store";

// Nomor episode dari judul ("Episode 23" → 23); null untuk judul tanpa nomor (mis. "Movie").
export function episodeNumberOf(title: string): number | null {
  const match = title.match(/episode\s+(\d+)/i);
  return match ? Number(match[1]) : null;
}

// Chapter manga boleh pecahan (mis. "Chapter 1105.5").
export function chapterNumberOf(title: string): number | null {
  const match = title.match(/chapter\s+(\d+(?:\.\d+)?)/i);
  return match ? Number(match[1]) : null;
}

export function chapterLabel(title: string): string {
  return title.replace(/^chapter\s+/i, "");
}

// Label pendek untuk penanda stasiun: "Episode 12.5" → "12.5", judul lain apa adanya.
export function episodeLabel(title: string): string {
  return title.replace(/^episode\s+/i, "");
}

// Garis rute: dua stasiun sebelumnya (netral: status tontonnya tidak diketahui di sini), stasiun sekarang, lalu progres di dalam episode itu.
export function RouteLine({
  current,
  progress,
  hasNext = false,
  className = "",
}: {
  current: number | null;
  progress?: EpisodeProgress;
  // Episode berikutnya sudah keluar dan belum ditonton: digambar sebagai stasiun "baru" (garis putus-putus).
  hasNext?: boolean;
  className?: string;
}) {
  const percent = progress ? Math.min(100, Math.round((progress.position / progress.duration) * 100)) : 0;
  const stations =
    current === null ? [] : [current - 2, current - 1, current].filter((n) => n >= 1);

  return (
    <div className={`flex items-center ${className}`} aria-hidden="true">
      {stations.map((n) => (
        <div key={n} className="flex flex-1 items-center first:flex-none">
          {n !== stations[0] && <span className="h-1 min-w-2 flex-1 bg-line-strong" />}
          <span
            className={`grid h-7 min-w-8 place-items-center rounded-md px-1.5 text-[13px] font-bold tabular-nums ${
              n === current
                ? "border-2 border-accent bg-ground text-ink ring-3 ring-accent/25"
                : "border border-line-strong bg-raised text-muted"
            }`}
          >
            {n}
          </span>
        </div>
      ))}
      {/* Sisa jalur: bagian terang = progres di episode sekarang. */}
      <span className="relative h-1 min-w-6 flex-[1.6] overflow-hidden rounded-r-full bg-line-strong">
        <span className="route-fill absolute inset-y-0 left-0 bg-accent" style={{ width: `${percent}%` }} />
      </span>
      {hasNext && current !== null && (
        <span className="grid h-7 min-w-8 place-items-center rounded-md border-2 border-dashed border-accent px-1.5 text-[13px] font-bold text-accent tabular-nums">
          {current + 1}
        </span>
      )}
    </div>
  );
}
