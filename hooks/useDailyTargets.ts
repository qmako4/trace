import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getDailyTargets, upsertDailyTargets, DEFAULT_TARGETS } from "@/services/dailyTargets";
import { useAuth } from "@/store/auth";
import { useDeviceData } from "@/store/deviceData";
import { isDemoMode } from "@/services/demoMode";

export type Targets = typeof DEFAULT_TARGETS;

// Guests set targets too: theirs stay on the phone, an account's go to
// Supabase.
export function useDailyTargets(): Targets {
  const userId = useAuth((s) => s.user?.id);
  const local = useDeviceData((s) => s.targets);
  const remote = useQuery({
    queryKey: ["daily-targets", userId],
    queryFn: () => (userId ? getDailyTargets(userId) : null),
    enabled: !isDemoMode && !!userId,
    staleTime: 60 * 60 * 1000,
  });
  const { kcal, protein_g, carbs_g, fat_g, max_upf_pct } = {
    ...DEFAULT_TARGETS,
    ...local,
    ...(remote.data ?? {}),
  };
  return { kcal, protein_g, carbs_g, fat_g, max_upf_pct };
}

export function useSaveTargets() {
  const userId = useAuth((s) => s.user?.id);
  const current = useDailyTargets();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (changes: Partial<Targets>) => {
      const next = { ...current, ...changes };
      if (isDemoMode || !userId) {
        useDeviceData.getState().setTargets(next);
        return;
      }
      const row = await upsertDailyTargets(userId, next);
      qc.setQueryData(["daily-targets", userId], row);
    },
  });
}
