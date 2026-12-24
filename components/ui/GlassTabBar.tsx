// Floating "liquid glass" tab bar, Instagram-style: a rounded bar that
// hovers over content with one tap to each part of the app.
// - iOS 26+: Apple's real Liquid Glass (expo-glass-effect).
// - Older iOS / Android: frosted blur (expo-blur) with a light tint.
// The centre Scan button is raised and green. Hidden on the camera tab.

import { useEffect, useRef, useState } from "react";
import { Animated, Platform, Pressable, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "expo-router/build/layouts/Tabs";
import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { Icon, type IconName } from "./Icon";
import { AppText } from "./Text";

const TABS: Record<string, { icon: IconName; label: string }> = {
  trace: { icon: "house", label: "Home" },
  calories: { icon: "flame", label: "Calories" },
  map: { icon: "map", label: "Map" },
  profile: { icon: "user", label: "Profile" },
};

const ACTIVE = "#007aff";
const IDLE = "rgba(60,60,67,0.62)";
const BAR_HEIGHT = 66;

let liquidGlass = false;
try {
  liquidGlass = Platform.OS === "ios" && isLiquidGlassAvailable();
} catch {
  liquidGlass = false;
}

function GlassBackground() {
  if (liquidGlass) {
    return <GlassView style={StyleSheet.absoluteFill} glassEffectStyle="regular" />;
  }
  return (
    <>
      <BlurView intensity={70} tint="light" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(255,255,255,0.55)" }]} />
    </>
  );
}

export function GlassTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index]?.name;
  const [slotWidth, setSlotWidth] = useState(0);
  const pill = useRef(new Animated.Value(0)).current;

  // Only routes that belong in the bar (Saved etc. are reachable elsewhere).
  const visible = state.routes.filter((r) => r.name === "scan" || TABS[r.name]);
  const activeSlot = visible.findIndex((r) => r.name === current);

  useEffect(() => {
    if (activeSlot < 0 || current === "scan") return;
    Animated.spring(pill, {
      toValue: activeSlot * slotWidth,
      useNativeDriver: true,
      damping: 18,
      stiffness: 220,
    }).start();
  }, [activeSlot, slotWidth, current, pill]);

  if (current === "scan") return null; // full-screen camera

  const onLayout = (e: LayoutChangeEvent) => setSlotWidth(e.nativeEvent.layout.width / visible.length);
  const showPill = activeSlot >= 0 && slotWidth > 0;

  return (
    <View
      pointerEvents="box-none"
      style={{ position: "absolute", left: 0, right: 0, bottom: Math.max(insets.bottom - 6, 12) }}
    >
      <View
        style={{
          marginHorizontal: 18,
          height: BAR_HEIGHT,
          borderRadius: BAR_HEIGHT / 2,
          shadowColor: "#0b1a33",
          shadowOpacity: 0.16,
          shadowRadius: 22,
          shadowOffset: { width: 0, height: 10 },
          elevation: 14,
        }}
      >
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            borderRadius: BAR_HEIGHT / 2,
            overflow: "hidden",
            borderWidth: liquidGlass ? 0 : StyleSheet.hairlineWidth,
            borderColor: "rgba(255,255,255,0.9)",
          }}
        >
          <GlassBackground />
        </View>

        <View style={{ flex: 1, flexDirection: "row", paddingHorizontal: 6 }} onLayout={onLayout}>
          {showPill ? (
            <Animated.View
              pointerEvents="none"
              style={{
                position: "absolute",
                top: 7,
                bottom: 7,
                left: 6,
                width: slotWidth,
                borderRadius: (BAR_HEIGHT - 14) / 2,
                backgroundColor: "rgba(0,122,255,0.12)",
                transform: [{ translateX: pill }],
              }}
            />
          ) : null}

          {visible.map((route) => {
            const focused = route.name === current;
            const onPress = () => {
              const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            };

            if (route.name === "scan") {
              return (
                <View key={route.key} style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                  <Pressable
                    onPress={onPress}
                    accessibilityRole="button"
                    accessibilityLabel="Scan a product"
                    style={({ pressed }) => ({
                      width: 54,
                      height: 54,
                      borderRadius: 27,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "#34c759",
                      transform: [{ scale: pressed ? 0.92 : 1 }],
                      shadowColor: "#34c759",
                      shadowOpacity: 0.5,
                      shadowRadius: 12,
                      shadowOffset: { width: 0, height: 6 },
                      elevation: 6,
                    })}
                  >
                    <Icon name="scan" size={25} color="#fff" strokeWidth={2.1} />
                  </Pressable>
                </View>
              );
            }

            const t = TABS[route.name];
            const colour = focused ? ACTIVE : IDLE;
            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={t.label}
                style={({ pressed }) => ({
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 3,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <Icon name={t.icon} size={23} color={colour} strokeWidth={focused ? 2 : 1.6} />
                <AppText
                  style={{
                    fontFamily: focused ? "Inter_600SemiBold" : "Inter_500Medium",
                    fontSize: 10,
                    color: colour,
                  }}
                >
                  {t.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
