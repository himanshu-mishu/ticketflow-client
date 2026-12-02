import { useQuery } from "@tanstack/react-query";
import api from "../services/api";

export function useActivity(ticketId) {
  return useQuery({
    queryKey: ["activity", ticketId],
    queryFn: async () => {
      const response = await api.get(`/tickets/${ticketId}/activity`);
      return response.data.activities;
    },
    enabled: Boolean(ticketId),
  });
}
