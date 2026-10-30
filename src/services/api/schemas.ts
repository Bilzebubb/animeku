export interface AnimeListItemDto {
  title?: string;
  poster?: string;
  episodes?: string;
  animeId?: string;
  latestReleaseDate?: string;
  releaseDay?: string;
  otakudesuUrl?: string;
}

export interface AnimeListDto {
  animeList?: AnimeListItemDto[];
}
