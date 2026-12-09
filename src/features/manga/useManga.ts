import { queryOptions, useQuery } from "@tanstack/react-query";
import { getChapter, getMangaDetail, getMangaList, searchManga } from "../../services/api/endpoints";
import type { MangaListKind } from "../../services/api/komiku";

export function useMangaList(kind: MangaListKind, page: number) {
  return useQuery({
    queryKey: ["manga", "list", kind, page],
    queryFn: ({ signal }) => getMangaList(kind, page, signal),
    // Data halaman sebelumnya hanya dipakai di daftar yang sama, bukan saat pindah tab.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[2] === kind ? previous : undefined),
    staleTime: 5 * 60 * 1000,
  });
}

export function useMangaSearch(query: string) {
  return useQuery({
    queryKey: ["manga", "search", query],
    queryFn: ({ signal }) => searchManga(query, signal),
    enabled: query.length > 0,
    staleTime: 10 * 60 * 1000,
  });
}

// Dipakai bersama halaman detail dan halaman baca (chapter sebelumnya/berikutnya).
export const mangaDetailQuery = (mangaId: string) =>
  queryOptions({
    queryKey: ["manga", "detail", mangaId],
    queryFn: ({ signal }) => getMangaDetail(mangaId, signal),
    staleTime: 10 * 60 * 1000,
  });

export function useMangaDetail(mangaId: string | null) {
  return useQuery({ ...mangaDetailQuery(mangaId ?? ""), enabled: mangaId !== null });
}

// Dipakai bersama halaman baca dan pemuatan awal chapter berikutnya.
export const chapterQuery = (chapterId: string) =>
  queryOptions({
    queryKey: ["manga", "chapter", chapterId],
    queryFn: ({ signal }) => getChapter(chapterId, signal),
    staleTime: 30 * 60 * 1000,
  });

export function useChapter(chapterId: string) {
  return useQuery(chapterQuery(chapterId));
}
