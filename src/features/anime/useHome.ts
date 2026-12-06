import { useQuery } from "@tanstack/react-query";
import { getHome, getSchedule } from "../../services/api/endpoints";

export function useHome() {
  return useQuery({
    queryKey: ["home"],
    queryFn: ({ signal }) => getHome(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useSchedule() {
  return useQuery({
    queryKey: ["schedule"],
    queryFn: ({ signal }) => getSchedule(signal),
    staleTime: 60 * 60 * 1000,
  });
}
