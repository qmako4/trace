// Bottom navigation: a floating liquid-glass bar (components/ui/GlassTabBar).
// Home · Calories · Scan · Map · Profile. Saved stays a route but lives
// under Profile instead of taking a slot in the bar.

import { Tabs } from "expo-router";
import { GlassTabBar } from "@/components/ui/GlassTabBar";

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="trace" />
      <Tabs.Screen name="calories" />
      <Tabs.Screen name="scan" />
      <Tabs.Screen name="map" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="saved" />
    </Tabs>
  );
}
