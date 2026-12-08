// Inline, non-blocking invitation shown in places that only make sense
// with an account (Saved, Profile). Guests can ignore it and keep using
// everything else.

import { View } from "react-native";
import { useRouter } from "expo-router";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { AppText } from "./Text";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { elevation } from "./elevation";

interface GuestCalloutProps {
  title: string;
  body: string;
}

export function GuestCallout({ title, body }: GuestCalloutProps) {
  const router = useRouter();
  return (
    <View className="mx-4 bg-white rounded-card-lg" style={elevation.card}>
      <View className="rounded-card-lg overflow-hidden" style={{ padding: 20 }}>
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: 120 }}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="guestGlow" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#34c759" stopOpacity={0.14} />
                <Stop offset="1" stopColor="#007aff" stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#guestGlow)" />
          </Svg>
        </View>
        <View
          className="items-center justify-center"
          style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: "#34c759" }}
        >
          <Icon name="bookmark" size={22} color="#fff" strokeWidth={2} />
        </View>
        <AppText variant="title3" style={{ marginTop: 14 }}>
          {title}
        </AppText>
        <AppText className="text-sub text-text-2" style={{ marginTop: 6 }}>
          {body}
        </AppText>
        <View style={{ gap: 10, marginTop: 18 }}>
          <Button label="Create free account" onPress={() => router.push("/(auth)/sign-up")} />
          <Button
            label="Sign in"
            variant="secondary"
            onPress={() => router.push("/(auth)/sign-in")}
          />
        </View>
      </View>
    </View>
  );
}
