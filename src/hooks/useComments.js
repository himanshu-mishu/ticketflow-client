import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../services/api";

export function useComments(ticketId) {
  return useQuery({
    queryKey: ["comments", ticketId],
    queryFn: async () => {
      const response = await api.get(`/tickets/${ticketId}/comments`);
      return response.data.comments;
    },
    enabled: Boolean(ticketId),
  });
}

export function useAddComment(ticketId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body) => {
      const response = await api.post(`/tickets/${ticketId}/comments`, {
        body,
      });

      return response.data.comment;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", ticketId] });
      queryClient.invalidateQueries({ queryKey: ["activity", ticketId] });
      queryClient.invalidateQueries({ queryKey: ["ticket", ticketId] });
    },
  });
}

export function useDeleteComment(ticketId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (commentId) => {
      await api.delete(`/tickets/${ticketId}/comments/${commentId}`);
      return commentId;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", ticketId] });
      queryClient.invalidateQueries({ queryKey: ["activity", ticketId] });
      queryClient.invalidateQueries({ queryKey: ["ticket", ticketId] });
    },
  });
}
