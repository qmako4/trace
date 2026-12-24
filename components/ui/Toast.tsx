import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useToast } from "@/store/toast";
import { Icon } from "./Icon";
import { Txt } from "./kit";
import { C, TAB_BAR_HEIGHT } from "./theme";

export function Toast() {
  const message = useToast((s) => s.message);
  const { bottom } = useSafeAreaInsets();
  if (!message) return null;
  return (
    <View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={{
        position: "absolute",
        left: 24,
        right: 24,
        bottom: bottom + TAB_BAR_HEIGHT + 14,
        minHeight: 52,
        paddingHorizontal: 18,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: C.text,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      }}
    >
      <Icon name="check" size={18} color={C.white} strokeWidth={2} />
      <Txt size={15} weight={600} color={C.white} style={{ flexShrink: 1 }}>
        {message}
      </Txt>
    </View>
  );
}
