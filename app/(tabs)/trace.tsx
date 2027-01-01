// Home. Three sections behind the pills: Scan, Water and Dairy. Dairy is a
// map that fills the screen, so it sits outside the scrolling page.

import { useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { DairySection } from "@/components/home/DairySection";
import { ScanSection } from "@/components/home/ScanSection";
import { WaterSection } from "@/components/home/WaterSection";
import { PendingScansBanner } from "@/components/today/PendingScansBanner";
import type { IconName } from "@/components/ui/Icon";
import { Chip, RoundButton, Title, Txt } from "@/components/ui/kit";
import { useTabBarSpace } from "@/components/ui/TabBar";
import { C, GUTTER } from "@/components/ui/theme";

type Section = "scan" | "water" | "dairy";

const SECTIONS: Array<{ id: Section; label: string; icon: IconName; title: string }> = [
  { id: "scan", label: "Scan", icon: "scan", title: "What’s in your food?" },
  { id: "water", label: "Water", icon: "drop", title: "What’s in your water?" },
  { id: "dairy", label: "Dairy", icon: "milk", title: "Find raw milk" },
];

export default function Home() {
  const router = useRouter();
  const [section, setSection] = useState<Section>("scan");
  const bottom = useTabBarSpace();
  const title = SECTIONS.find((s) => s.id === section)?.title;

  const header = (
    <>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          paddingHorizontal: GUTTER,
          paddingBottom: 18,
        }}
      >
        <View style={{ flex: 1 }}>
          <Txt size={15} color={C.muted}>
            Hello,
          </Txt>
          <Title>{title}</Title>
        </View>
        {section === "dairy" ? null : (
          <RoundButton
            icon="search"
            label="Search products"
            onPress={() => router.push("/scans")}
          />
        )}
      </View>

      <View
        accessibilityRole="tablist"
        style={{ flexDirection: "row", gap: 8, paddingHorizontal: GUTTER, paddingBottom: 18 }}
      >
        {SECTIONS.map((s) => (
          <Chip
            key={s.id}
            grow
            role="tab"
            icon={s.icon}
            label={s.label}
            on={section === s.id}
            onPress={() => setSection(s.id)}
          />
        ))}
      </View>
    </>
  );

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: C.white }}>
      {section === "dairy" ? (
        <View style={{ flex: 1, paddingTop: 6 }}>
          {header}
          <DairySection />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 6, paddingBottom: bottom + 28 }}
        >
          {header}
          {section === "scan" ? (
            <>
              <PendingScansBanner />
              <ScanSection />
            </>
          ) : (
            <WaterSection />
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
