// Pemutar pihak ketiga (embed) dan tombol pilihan host-nya.

export default function EmbedPlayer({ url, title }: { url: string; title: string }) {
  return (
    // Tanpa allow-popups dan allow-top-navigation: iklan di pemutar pihak ketiga tidak bisa membuka jendela baru atau mengambil alih aplikasi. allow-forms: pemutar seperti upbolt mengirim form ke halamannya sendiri saat tombol play ditekan.
    <iframe
      src={url}
      title={`Pemutar ${title}`}
      sandbox="allow-scripts allow-same-origin allow-presentation allow-forms"
      allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
      allowFullScreen
      className="h-full w-full"
    />
  );
}

export const serverButtonClass = "chip";

// Satu tombol per alamat pemutar, diberi nama host-nya (mis. "upbolt.to").
export function HostButtons({
  urls,
  selected,
  onSelect,
}: {
  urls: string[];
  selected: number | null;
  onSelect: (index: number) => void;
}) {
  return urls.map((url, index) => (
    <button key={url} onClick={() => onSelect(index)} aria-pressed={selected === index} className={serverButtonClass}>
      {new URL(url).hostname.replace(/^www\./, "")}
    </button>
  ));
}
