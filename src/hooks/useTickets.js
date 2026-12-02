import { useQuery } from "@tanstack/react-query";
import api from "../services/api";

export function useTickets({
  page = 1,
  limit = 10,
  status,
  priority,
  assigneeId,
  q,
  overdue,
  sort = "createdAt",
  order = "desc",
} = {}) {
  return useQuery({
    queryKey: [
      "tickets",
      { page, limit, status, priority, assigneeId, q, overdue, sort, order },
    ],

    queryFn: async () => {
      const response = await api.get("/tickets", {
        params: {
          page,
          limit,
          status,
          priority,
          assigneeId,
          q,
          overdue,
          sort,
          order,
        },
      });

      return response.data;
    },

    placeholderData: (previous) => previous,
  });
}
