// "Your area" pill plus the sheet behind it: use my location, a few UK
// cities, or search for any place.

import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useLocateMe } from "@/hooks/useLocateMe";
import { useLocation } from "@/store/location";
import { Icon } from "./Icon";
import { Heading, PillButton, Press, Sheet, Txt } from "./kit";
import { C } from "./theme";

const CITIES = [
  { city: "Bristol", region: "England", lat: 51.4545, lng: -2.5879 },
  { city: "London", region: "England", lat: 51.5074, lng: -0.1278 },
  { city: "Manchester", region: "England", lat: 53.4808, lng: -2.2426 },
  { city: "Cardiff", region: "Wales", lat: 51.4816, lng: -3.1791 },
  { city: "Belfast", region: "Northern Ireland", lat: 54.5973, lng: -5.9301 },
];

export function AreaPill({ onPress, bg = C.fill }: { onPress: () => void; bg?: string }) {
  const city = useLocation((s) => s.city);
  return (
    <Press
      onPress={onPress}
      accessibilityLabel={city ? `Your area: ${city}. Change` : "Choose your area"}
      style={{
        minHeight: 44,
        maxWidth: 180,
        paddingLeft: 18,
        paddingRight: 14,
        borderRadius: 999,
        backgroundColor: bg,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
      }}
    >
      <Txt size={15} weight={600} numberOfLines={1} style={{ flexShrink: 1 }}>
        {city ?? "Your area"}
      </Txt>
      <Icon name="chevron-down" size={16} color={C.text} strokeWidth={2.2} />
    </Press>
  );
}

interface AreaSheetProps {
  visible: boolean;
  onClose: () => void;
  onChosen?: () => void;
  note?: string | null;
}

export function AreaSheet({ visible, onClose, onChosen, note }: AreaSheetProps) {
  const router = useRouter();
  const setOverride = useLocation((s) => s.setOverride);
  const { locating, locate } = useLocateMe();
  const [problem, setProblem] = useState<string | null>(null);

  async function useMine() {
    setProblem(null);
    const result = await locate();
    if (result === "ready") {
      onClose();
      onChosen?.();
    } else {
      setProblem(LOCATION_PROBLEM[result]);
    }
  }

  const message = problem ?? note;
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Heading size={24}>Choose your area</Heading>
      {message ? (
        <Txt size={15} color={C.muted} style={{ marginTop: 8 }}>
          {message}
        </Txt>
      ) : null}
      <PillButton
        full
        height={54}
        label={locating ? "Finding you…" : "Use my location"}
        disabled={locating}
        onPress={useMine}
        style={{ marginTop: 18, marginBottom: 8 }}
      />
      {CITIES.map((c) => (
        <Press
          key={c.city}
          onPress={() => {
            setOverride({ ...c, postcode: null, country: "GB" });
            setProblem(null);
            onClose();
            onChosen?.();
          }}
          style={{
            minHeight: 52,
            justifyContent: "center",
            borderBottomWidth: 1,
            borderBottomColor: C.line,
          }}
        >
          <Txt weight={600}>{c.city}</Txt>
        </Press>
      ))}
      <View>
        <Press
          onPress={() => {
            onClose();
            // Let this sheet finish closing before opening the next screen.
            setTimeout(() => router.push("/location-picker"), 350);
          }}
          style={{ minHeight: 52, flexDirection: "row", alignItems: "center", gap: 10 }}
        >
          <Icon name="search" size={20} color={C.text} />
          <Txt weight={600}>Search for another place</Txt>
        </Press>
      </View>
    </Sheet>
  );
}

export const LOCATION_PROBLEM = {
  denied: "Location is switched off for this app. Pick a place below instead.",
  error: "We couldn’t find your location. Pick a place below instead.",
} as const;
