// Meal photos being worked out. Tap a finished one to see the estimate.

import { ActivityIndicator, Image, View } from "react-native";
import { useRouter } from "expo-router";
import { Icon } from "@/components/ui/Icon";
import { cardStyle, Press, RoundButton, Txt } from "@/components/ui/kit";
import { C, GUTTER } from "@/components/ui/theme";
import { isExampleResult, usePendingScans, type PendingScan } from "@/store/pendingScans";

export function PendingScansBanner() {
  const scans = usePendingScans((s) => s.scans);
  if (scans.length === 0) return null;
  return (
    <View style={{ paddingHorizontal: GUTTER, paddingBottom: 14, gap: 8 }}>
      {scans.map((scan) => (
        <ScanRow key={scan.id} scan={scan} />
      ))}
    </View>
  );
}

function describe(scan: PendingScan): { title: string; body: string } {
  if (scan.status === "error") {
    return { title: "That photo didn’t work", body: "Try again with a clearer shot." };
  }
  if (scan.status === "analyzing" || !scan.result) {
    return { title: "Working out your meal", body: "This takes a few seconds." };
  }
  if (isExampleResult(scan.result)) {
    return { title: "Example result ready", body: "Photo estimates aren’t switched on yet." };
  }
  return {
    title: scan.result.title,
    body: `About ${Math.round(scan.result.calories_estimate)} kcal. Tap to check and add.`,
  };
}

function ScanRow({ scan }: { scan: PendingScan }) {
  const router = useRouter();
  const dismiss = usePendingScans((s) => s.dismiss);
  const { title, body } = describe(scan);
  const done = scan.status === "done";

  return (
    <View
      style={[cardStyle, { flexDirection: "row", alignItems: "center", padding: 10, gap: 6 }]}
    >
      <Press
        disabled={!done}
        onPress={() => router.push({ pathname: "/photo-result", params: { id: scan.id } })}
        style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48 }}
      >
        <Image
          source={{ uri: scan.imageUri }}
          style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: C.fill }}
          resizeMode="cover"
        />
        <View style={{ flex: 1 }}>
          <Txt size={15} weight={600} numberOfLines={2}>
            {title}
          </Txt>
          <Txt size={14} color={C.muted}>
            {body}
          </Txt>
        </View>
        {done ? <Icon name="chevron-right" size={18} color={C.text} strokeWidth={2} /> : null}
      </Press>
      {scan.status === "analyzing" ? (
        <ActivityIndicator color={C.text} style={{ width: 44 }} />
      ) : (
        <RoundButton
          icon="close"
          label="Dismiss"
          size={44}
          iconSize={18}
          bg="transparent"
          color={C.muted}
          onPress={() => dismiss(scan.id)}
        />
      )}
    </View>
  );
}
