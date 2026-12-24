// Slim Instagram-style bottom bar: full width, icons only, thin glass
// background with a hairline top edge. Active tab = dark, bolder icon.
// - iOS 26+: Apple's real Liquid Glass (expo-glass-effect).
// - Older iOS / Android: frosted blur (expo-blur) with a light tint.
// Hidden on the full-screen camera tab.

import { Platform, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "expo-router/build/layouts/Tabs";
import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { Icon, type IconName } from "./Icon";

const TABS: Record<string, { icon: IconName; label: string }> = {
  trace: { icon: "house", label: "Home" },
  calories: { icon: "flame", label: "Calories" },
  scan: { icon: "scan", label: "Scan a product" },
  map: { icon: "map", label: "Map" },
  profile: { icon: "user", label: "Profile" },
};

const ACTIVE = "#000";
const IDLE = "rgba(60,60,67,0.55)";
const BAR_HEIGHT = 48;

let liquidGlass = false;
try {
  liquidGlass = Platform.OS === "ios" && isLiquidGlassAvailable();
} catch {
  liquidGlass = false;
}

export function GlassTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index]?.name;
  if (current === "scan") return null; // full-screen camera

  const visible = state.routes.filter((r) => TABS[r.name]);

  return (
    <View
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingBottom: insets.bottom,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: "rgba(60,60,67,0.18)",
      }}
    >
      {liquidGlass ? (
        <GlassView style={StyleSheet.absoluteFill} glassEffectStyle="regular" />
      ) : (
        <>
          <BlurView intensity={80} tint="light" style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(255,255,255,0.72)" }]} />
        </>
      )}

      <View style={{ height: BAR_HEIGHT, flexDirection: "row" }}>
        {visible.map((route) => {
          const focused = route.name === current;
          const t = TABS[route.name];
          const onPress = () => {
            const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={t.label}
              hitSlop={4}
              style={({ pressed }) => ({
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.5 : 1,
              })}
            >
              <Icon
                name={t.icon}
                size={25}
                color={focused ? ACTIVE : IDLE}
                strokeWidth={focused ? 2.2 : 1.6}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
