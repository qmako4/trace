// Bottom bar: light grey, rounded top corners, line icons with names.

import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "expo-router/build/layouts/Tabs";
import { Icon, type IconName } from "./Icon";
import { Txt } from "./kit";
import { C, TAB_BAR_HEIGHT } from "./theme";

const TABS: Record<string, { icon: IconName; label: string }> = {
  trace: { icon: "house", label: "Home" },
  calories: { icon: "flame", label: "Calories" },
  scan: { icon: "scan", label: "Scan" },
  map: { icon: "map", label: "Map" },
  profile: { icon: "user", label: "Profile" },
};

// Space a scrolling tab screen leaves at the bottom so nothing hides
// behind the bar.
export function useTabBarSpace(): number {
  return TAB_BAR_HEIGHT + useSafeAreaInsets().bottom;
}

export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index]?.name;

  return (
    <View
      accessibilityRole="tablist"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        minHeight: TAB_BAR_HEIGHT + insets.bottom,
        paddingBottom: insets.bottom,
        paddingHorizontal: 14,
        flexDirection: "row",
        backgroundColor: C.fill,
        borderTopLeftRadius: 26,
        borderTopRightRadius: 26,
        borderWidth: 1,
        borderBottomWidth: 0,
        borderColor: "#efeff1",
      }}
    >
      {state.routes
        .filter((r) => TABS[r.name])
        .map((route) => {
          // Saved is opened from Profile, so Profile stays lit there.
          const focused =
            route.name === current || (current === "saved" && route.name === "profile");
          const { icon, label } = TABS[route.name];
          const color = focused ? C.text : C.muted;
          return (
            <Pressable
              key={route.key}
              onPress={() => {
                const event = emitter.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (route.name !== current && !event.defaultPrevented) navigateToTab(route.key);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              style={({ pressed }) => ({
                flex: 1,
                minHeight: 58,
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
                opacity: pressed ? 0.5 : 1,
              })}
            >
              <Icon name={icon} size={25} color={color} strokeWidth={focused ? 2 : 1.8} />
              <Txt
                size={11}
                weight={600}
                leading={1.2}
                color={color}
                numberOfLines={1}
                maxFontSizeMultiplier={1.4}
              >
                {label}
              </Txt>
            </Pressable>
          );
        })}
    </View>
  );
}
