// Bottom navigation: Home, Calories, Scan, Map, Profile. Saved stays a
// route but is opened from Profile instead of taking a slot in the bar.

import { View } from "react-native";
import { Tabs } from "expo-router";
import { TabBar } from "@/components/ui/TabBar";
import { Toast } from "@/components/ui/Toast";

export default function TabsLayout() {
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: "#ffffff" } }}
      >
        <Tabs.Screen name="trace" />
        <Tabs.Screen name="calories" />
        <Tabs.Screen name="scan" />
        <Tabs.Screen name="map" />
        <Tabs.Screen name="profile" />
        <Tabs.Screen name="saved" />
      </Tabs>
      <Toast />
    </View>
  );
}
