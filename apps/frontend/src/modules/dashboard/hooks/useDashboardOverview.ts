import { useQuery } from "@tanstack/react-query";
import { getDashboardOverview } from "../api/dashboard.api";

export function useDashboardOverview() {
  return useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: ({ signal }) => getDashboardOverview(signal),
    staleTime: 60_000,
  });
}
