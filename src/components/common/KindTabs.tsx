import { useSearchParams } from "react-router";

export type Kind = "anime" | "komik";

// Tab Anime/Komik (Riwayat, Favorit), disimpan di URL (?tab=komik) supaya Kembali tetap di tab yang sama.
export function useKindTab(): [Kind, (kind: Kind) => void] {
  const [params, setParams] = useSearchParams();
  const kind: Kind = params.get("tab") === "komik" ? "komik" : "anime";
  return [kind, (next) => setParams(next === "komik" ? { tab: "komik" } : {}, { replace: true })];
}

export default function KindTabs({
  value,
  onChange,
  badges = {},
}: {
  value: Kind;
  onChange: (kind: Kind) => void;
  // Angka kecil di samping label (mis. jumlah favorit yang punya yang baru).
  badges?: Partial<Record<Kind, number>>;
}) {
  const tabs: { kind: Kind; label: string }[] = [
    { kind: "anime", label: "Anime" },
    { kind: "komik", label: "Komik" },
  ];
  return (
    <div className="mt-5 flex gap-2" role="group" aria-label="Jenis">
      {tabs.map(({ kind, label }) => (
        <button key={kind} onClick={() => onChange(kind)} aria-pressed={kind === value} className="chip">
          {label}
          {Boolean(badges[kind]) && (
            <span className="ml-1.5 rounded-md bg-accent px-1.5 text-xs leading-5 font-bold text-on-accent tabular-nums">
              {badges[kind]}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
