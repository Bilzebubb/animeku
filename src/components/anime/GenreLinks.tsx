import { Link } from "react-router";
import type { Genre } from "../../types/anime";

export default function GenreLinks({ genres, label = "Genre" }: { genres: Genre[]; label?: string }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label={label}>
      {genres.map((genre) => (
        <li key={genre.id}>
          <Link
            to={`/genres/${genre.id}`}
            className="block rounded-md bg-zinc-800 px-2.5 py-1 text-xs text-zinc-300 hover:bg-zinc-700 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            {genre.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}
