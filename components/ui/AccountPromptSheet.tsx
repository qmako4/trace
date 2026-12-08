// Dismissible bottom sheet shown when a guest taps a feature that needs
// an account. Mounted once in the root layout; driven by useAccountGate.

import { useEffect, useRef } from "react";
import { Animated, Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { useAccountGate } from "@/store/accountGate";
import { Icon, type IconName } from "./Icon";
import { AppText } from "./Text";
import { Button } from "./Button";

const PERKS: { icon: IconName; text: string }[] = [
  { icon: "bookmark", text: "Save producers and products" },
  { icon: "scan", text: "Keep your scan history across devices" },
  { icon: "leaf", text: "Set personal daily targets" },
];

export function AccountPromptSheet() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const visible = useAccountGate((s) => s.visible);
  const reason = useAccountGate((s) => s.reason);
  const close = useAccountGate((s) => s.close);
  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      slide.setValue(0);
      Animated.spring(slide, {
        toValue: 1,
        useNativeDriver: true,
        damping: 22,
        stiffness: 220,
        mass: 0.9,
      }).start();
    }
  }, [visible, slide]);

  const translateY = slide.interpolate({ inputRange: [0, 1], outputRange: [420, 0] });

  function go(path: "/(auth)/sign-up" | "/(auth)/sign-in") {
    close();
    // Let the sheet close before pushing the auth modal.
    setTimeout(() => router.push(path), 180);
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <View style={{ flex: 1, justifyContent: "flex-end" }}>
        <Pressable
          onPress={close}
          accessibilityLabel="Close"
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(10,20,35,0.38)" }}
        />
        <Animated.View
          style={{
            transform: [{ translateY }],
            backgroundColor: "#fff",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            paddingHorizontal: 22,
            paddingTop: 10,
            paddingBottom: Math.max(insets.bottom, 16) + 6,
            overflow: "hidden",
          }}
        >
          <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: 160 }}>
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id="sheetGlow" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#34c759" stopOpacity={0.14} />
                  <Stop offset="1" stopColor="#34c759" stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#sheetGlow)" />
            </Svg>
          </View>

          <View className="items-center" style={{ paddingBottom: 6 }}>
            <View style={{ width: 38, height: 5, borderRadius: 3, backgroundColor: "rgba(60,60,67,0.2)" }} />
          </View>

          <View className="flex-row justify-end">
            <Pressable
              onPress={close}
              hitSlop={10}
              className="rounded-full items-center justify-center"
              style={{ width: 32, height: 32, backgroundColor: "rgba(118,118,128,0.12)" }}
            >
              <Icon name="close" size={14} color="rgba(60,60,67,0.7)" strokeWidth={2.4} />
            </Pressable>
          </View>

          <View
            className="items-center justify-center"
            style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: "#34c759" }}
          >
            <Icon name="leaf" size={28} color="#fff" strokeWidth={2} />
          </View>

          <AppText variant="title2" style={{ marginTop: 16 }}>
            Create a free account
          </AppText>
          <AppText className="text-sub text-text-2" style={{ marginTop: 6 }}>
            {reason
              ? `You'll need an account ${reason}. Everything else works without one.`
              : "Everything works without an account. Sign up when you want to keep things."}
          </AppText>

          <View style={{ gap: 12, marginTop: 18, marginBottom: 22 }}>
            {PERKS.map((p) => (
              <View key={p.text} className="flex-row items-center" style={{ gap: 12 }}>
                <View
                  className="items-center justify-center"
                  style={{ width: 30, height: 30, borderRadius: 9, backgroundColor: "rgba(52,199,89,0.12)" }}
                >
                  <Icon name={p.icon} size={16} color="#1e8e3e" strokeWidth={2} />
                </View>
                <AppText className="text-sub font-sans-medium text-text-1">{p.text}</AppText>
              </View>
            ))}
          </View>

          <View style={{ gap: 10 }}>
            <Button label="Create free account" onPress={() => go("/(auth)/sign-up")} />
            <Button label="I already have an account" variant="secondary" onPress={() => go("/(auth)/sign-in")} />
            <Pressable onPress={close} hitSlop={8} style={{ paddingVertical: 8 }}>
              <AppText className="text-sub font-sans-medium text-text-2 text-center">Not now</AppText>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
