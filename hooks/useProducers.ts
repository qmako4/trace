import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getProducerById,
  getSavedProducers,
  toggleSaveProducer,
} from "@/services/producers";
import { isDemoMode } from "@/services/demoMode";
import { useAuth } from "@/store/auth";

export function useProducer(id: string | undefined) {
  return useQuery({
    queryKey: ["producer", id, isDemoMode],
    queryFn: () => {
      if (!id) throw new Error("No producer id");
      if (isDemoMode) return null;
      return getProducerById(id);
    },
    enabled: !!id,
  });
}

export function useSavedProducersList() {
  const userId = useAuth((s) => s.user?.id);

  return useQuery({
    queryKey: ["saved-producers", userId],
    queryFn: () => (userId ? getSavedProducers(userId) : []),
    enabled: !isDemoMode && !!userId,
  });
}

export function useToggleSaveProducer() {
  const userId = useAuth((s) => s.user?.id);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (producerId: string) => {
      if (!userId) throw new Error("Not signed in");
      return toggleSaveProducer(userId, producerId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["saved-producers"] });
    },
  });
}
