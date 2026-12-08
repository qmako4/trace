// Today / home dashboard.
//   1. Location pill + avatar
//   2. Date + "Today" large title
//   3. Around you (env grid)
//   4. Check another place
//   5. Recently checked (horizontal)
//   6. Traced to source (horizontal)
//   7. Recently scanned (grouped list)

import { Pressable, ScrollView, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { LocationPill } from "@/components/ui/LocationPill";
import { AppText } from "@/components/ui/Text";
import { DemoBanner } from "@/components/ui/DemoBanner";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EnvGrid } from "@/components/env/EnvGrid";
import { CheckAnotherPlace } from "@/components/history/CheckAnotherPlace";
import { TodayCard } from "@/components/today/TodayCard";
import { PendingScansBanner } from "@/components/today/PendingScansBanner";
import { RecentlyChecked } from "@/components/history/RecentlyChecked";
import { TracedToSource } from "@/components/history/TracedToSource";
import { RecentScans } from "@/components/history/RecentScans";
import { useDeviceLocation } from "@/hooks/useDeviceLocation";
import { useLocation } from "@/store/location";
import { useScanHistory } from "@/hooks/useScan";
import { useAuth } from "@/store/auth";
import { useAccountGate } from "@/store/accountGate";
import { Icon } from "@/components/ui/Icon";
import { elevation } from "@/components/ui/elevation";

// Staggered fade-up for each home section.
const enter = (i: number) => FadeInDown.delay(60 + i * 70).duration(420);

export default function TraceHome() {
  const router = useRouter();
  useDeviceLocation();
  const city = useLocation((s) => s.city);
  const postcode = useLocation((s) => s.postcode);
  const country = useLocation((s) => s.country);
  const user = useAuth((s) => s.user);
  const openAccount = useAccountGate((s) => s.open);
  const scans = useScanHistory(20);
  const pillRight = postcode ?? country ?? "—";

  const now = new Date();
  const dateLabel = now.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const initial = (user?.email ?? "?").charAt(0).toUpperCase();

  return (
    <View className="flex-1 bg-[#f2f3f7]">
      {/* Soft green glow behind the header for depth */}
      <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, height: 320 }}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="homeGlow" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#34c759" stopOpacity={0.16} />
              <Stop offset="0.55" stopColor="#64d2ff" stopOpacity={0.06} />
              <Stop offset="1" stopColor="#f2f3f7" stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#homeGlow)" />
        </Svg>
      </View>

      <SafeAreaView edges={["top"]} className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          <DemoBanner />

          <PendingScansBanner />

          <View className="px-5 pt-3 flex-row items-center justify-between">
            <LocationPill
              city={city ?? "Set location"}
              postcode={pillRight}
              onPress={() => router.push("/location-picker")}
            />
            {user ? (
              <Pressable
                onPress={() => router.push("/(tabs)/profile")}
                className="rounded-full items-center justify-center active:opacity-80"
                style={[{ width: 38, height: 38, backgroundColor: "#34c759" }, elevation.soft]}
              >
                <AppText className="font-sans-bold" style={{ fontSize: 15, color: "#fff" }}>
                  {initial}
                </AppText>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => openAccount()}
                className="flex-row items-center bg-white rounded-pill px-3 py-2 active:opacity-80"
                style={[{ gap: 6 }, elevation.soft]}
              >
                <Icon name="user" size={15} color="#007aff" strokeWidth={2} />
                <AppText className="text-sub font-sans-semibold text-action">Sign in</AppText>
              </Pressable>
            )}
          </View>

          <Animated.View entering={enter(0)} style={{ paddingHorizontal: 20, paddingTop: 20 }}>
            <AppText
              className="font-sans-semibold"
              style={{ fontSize: 13, letterSpacing: 0.6, color: "#1e8e3e", textTransform: "uppercase" }}
            >
              {dateLabel}
            </AppText>
            <AppText variant="largeTitle" style={{ marginTop: 4 }}>
              Today
            </AppText>
          </Animated.View>

          <Animated.View entering={enter(1)}>
            <SectionHeader title="Your day" actionLabel="Edit targets" onActionPress={() => router.push("/targets")} />
            <TodayCard onPress={() => router.push("/targets")} />
          </Animated.View>

          <Animated.View entering={enter(2)}>
            <SectionHeader title="Around you" actionLabel="Last 60 min" />
            <EnvGrid />
          </Animated.View>

          <Animated.View entering={enter(3)}>
            <View style={{ height: 14 }} />
            <CheckAnotherPlace onPress={() => router.push("/location-picker")} />
          </Animated.View>

          <SectionHeader title="Recently checked" actionLabel="See all" />
          <RecentlyChecked items={[]} />

          <SectionHeader title="Traced to source" actionLabel="See all" />
          <TracedToSource items={scans.data ?? []} />

          <SectionHeader title="Recently scanned" actionLabel="All scans" />
          <RecentScans scans={scans.data ?? []} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
