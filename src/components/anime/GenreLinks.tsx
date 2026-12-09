import { Link } from "react-router";
import type { Genre } from "../../types/anime";

export default function GenreLinks({
  genres,
  label = "Genre",
  className = "flex flex-wrap gap-2",
}: {
  genres: Genre[];
  label?: string;
  className?: string;
}) {
  return (
    <ul className={className} aria-label={label}>
      {genres.map((genre) => (
        <li key={genre.id}>
          <Link
            to={`/genres/${genre.id}`}
            className="block rounded-lg border border-line bg-panel px-3 py-1 text-[13px] font-medium text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            {genre.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}
