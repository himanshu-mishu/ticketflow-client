import { useQuery } from "@tanstack/react-query";
import api from "../services/api";

export function useTicket(id) {
  return useQuery({
    queryKey: ["ticket", id],
    queryFn: async () => {
      const response = await api.get(`/tickets/${id}`);
      return response.data.ticket;
    },
    enabled: Boolean(id),
  });
}
