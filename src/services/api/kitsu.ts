import { fetchJson } from "./client";

// Kitsu (database anime/manga publik, tanpa kunci API): pencariannya toleran typo dan mengenal judul
// Inggris/Jepang ("attack on titan", "進撃の巨人", "one pice"). Dipakai hanya untuk mendapat judul resmi
// (romaji, kanonik, Inggris) yang lalu dicari di sumber; sumber tetap yang menentukan hasil.
const KITSU_URL = "https://kitsu.io/api/edge";

interface KitsuResponse {
  data?: { attributes?: { canonicalTitle?: unknown; titles?: Record<string, unknown> } }[];
}

// Satu daftar judul per hasil, hasil yang paling cocok lebih dulu.
export async function kitsuTitles(query: string, kind: "anime" | "manga", signal?: AbortSignal): Promise<string[][]> {
  const url = `${KITSU_URL}/${kind}?filter[text]=${encodeURIComponent(query)}&page[limit]=3&fields[${kind}]=canonicalTitle,titles`;
  const response = await fetchJson<KitsuResponse>(url, { Accept: "application/vnd.api+json" }, signal);
  return (response.data ?? []).map(({ attributes }) =>
    [attributes?.titles?.en_jp, attributes?.canonicalTitle, attributes?.titles?.en].filter(
      (title): title is string => typeof title === "string" && title.trim().length > 0,
    ),
  );
}
