import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../services/api";

export function useUpdateTicket(id) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates) => {
      const response = await api.patch(`/tickets/${id}`, updates);
      return response.data.ticket;
    },

    onSuccess: (ticket) => {
      queryClient.setQueryData(["ticket", id], ticket);
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      queryClient.invalidateQueries({ queryKey: ["activity", id] });
    },
  });
}

export function useDeleteTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      await api.delete(`/tickets/${id}`);
      return id;
    },

    onSuccess: (id) => {
      queryClient.removeQueries({ queryKey: ["ticket", id] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
