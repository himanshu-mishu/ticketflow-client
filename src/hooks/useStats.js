import { useQuery } from "@tanstack/react-query";
import api from "../services/api";

export function useStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const response = await api.get("/tickets/stats");
      return response.data;
    },
  });
}
