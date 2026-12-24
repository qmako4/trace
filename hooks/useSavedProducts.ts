import { useAuth } from "@/store/auth";
import { useDeviceData, type SavedProduct } from "@/store/deviceData";
import { useToast } from "@/store/toast";
import { useRequireAccount } from "./useRequireAccount";

const NONE: SavedProduct[] = [];

export function useSavedProducts() {
  const userId = useAuth((s) => s.user?.id);
  const saved = useDeviceData((s) => (userId ? s.saved[userId] : undefined)) ?? NONE;
  const requireAccount = useRequireAccount();

  return {
    saved,
    isSaved: (barcode: string) => saved.some((p) => p.barcode === barcode),
    toggle: (product: SavedProduct) => {
      const wasGuest = !userId;
      return requireAccount("to save products", () => {
        // Read the id now: this may run just after signing up.
        const id = useAuth.getState().user?.id;
        if (!id) return;
        const { saved: all, toggleSaved } = useDeviceData.getState();
        const had = all[id]?.some((p) => p.barcode === product.barcode) ?? false;
        // A guest who taps the heart and then signs in wants it saved, even
        // if this account had it already.
        if (!(wasGuest && had)) toggleSaved(id, product);
        useToast.getState().show(had && !wasGuest ? "Removed from saved" : "Saved");
      });
    },
  };
}
