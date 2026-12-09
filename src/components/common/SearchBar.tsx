import { Search } from "lucide-react";

// Kotak cari (Beranda, Manga); kata kunci disimpan di URL (?q=) oleh pemanggil supaya hasil tetap ada saat kembali.
export default function SearchBar({
  query,
  onSearch,
  label,
  placeholder,
}: {
  query: string;
  onSearch: (value: string) => void;
  label: string;
  placeholder: string;
}) {
  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(new FormData(event.currentTarget).get("q")?.toString().trim() ?? "");
      }}
      className="flex max-w-2xl gap-2"
    >
      <label htmlFor="search-input" className="sr-only">
        {label}
      </label>
      <div className="relative flex-1">
        <Search
          size={18}
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-faint"
          aria-hidden="true"
        />
        <input
          id="search-input"
          name="q"
          type="search"
          defaultValue={query}
          key={query}
          placeholder={placeholder}
          className="h-11 w-full rounded-[10px] border border-line-strong bg-panel pr-3 pl-11 text-[15px] text-ink caret-accent transition-colors placeholder:text-faint hover:border-faint focus:border-accent focus-visible:outline-none"
        />
      </div>
      <button type="submit" className="btn btn-primary h-11 px-5">
        Cari
      </button>
    </form>
  );
}
