export interface AnimeSummary {
  id: string;
  title: string;
  posterUrl: string | null;
  latestEpisode: number | null;
  releaseDay: string | null;
  latestReleaseDate: string | null;
}

export interface EpisodeLink {
  id: string;
  title: string;
}

export interface AnimeDetail {
  id: string;
  title: string;
  japaneseTitle: string | null;
  posterUrl: string | null;
  score: string | null;
  type: string | null;
  status: string | null;
  totalEpisodes: string | null;
  duration: string | null;
  aired: string | null;
  studios: string | null;
  genres: Genre[];
  synopsis: string[];
  // Urutan dari sumber: episode terbaru di atas.
  episodes: EpisodeLink[];
  // "Rekomendasi anime" dari sumber.
  related: AnimeSummary[];
}

export interface StreamServer {
  name: string;
  quality: string;
  // Data yang dikirim ke sumber untuk mendapatkan URL pemutar.
  token: string;
}

// video: file langsung, diputar pemutar sendiri. embed: halaman pemutar pihak ketiga (iframe).
export interface StreamSource {
  kind: "video" | "embed";
  url: string;
}

export interface EpisodeDetail {
  id: string;
  title: string;
  animeId: string | null;
  defaultStreamUrl: string | null;
  prevEpisodeId: string | null;
  nextEpisodeId: string | null;
  servers: StreamServer[];
}

export interface Genre {
  id: string;
  title: string;
}

export interface ScheduleDay {
  // Nama hari dari sumber ("Senin" … "Minggu", kadang "Random").
  day: string;
  anime: { id: string; title: string }[];
}
