// Teks berbahasa Inggris dari sumber, dibahasakan untuk UI. Tanpa import supaya bisa dites di Node.

// "22 min. per ep." → "22 mnt/ep", "2 hr. 35 min. per ep." → "2 jam 35 mnt" (movie: tanpa "/ep").
export function formatDuration(duration: string, perEpisode = true): string {
  const text = duration
    .replace(/\s*per\s*ep\.?/i, "")
    .replace(/\bhr\.?/i, "jam")
    .replace(/\bmin\.?/i, "mnt")
    .trim();
  return perEpisode ? `${text}/ep` : text;
}

const STATUS: Record<string, string> = {
  ongoing: "Sedang tayang",
  completed: "Tamat",
  complete: "Tamat",
};

export function formatStatus(status: string): string {
  return STATUS[status.trim().toLowerCase()] ?? status;
}
