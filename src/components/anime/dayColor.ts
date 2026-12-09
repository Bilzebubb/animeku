// Warna jalur per hari tayang, dipakai di jadwal dan kartu anime. Hari tak dikenal ("Random") → null.
const DAY_COLORS: Record<string, string> = {
  senin: "#38b6ff",
  selasa: "#9bd13c",
  rabu: "#22c3b0",
  kamis: "#a58bff",
  jumat: "#3ccf7a",
  sabtu: "#f7c531",
  minggu: "#ff6b9a",
};

export const normalizeDay = (day: string) => day.toLowerCase().replace(/[^a-z]/g, "");

export function dayColor(day: string | null): string | null {
  return day ? (DAY_COLORS[normalizeDay(day)] ?? null) : null;
}
