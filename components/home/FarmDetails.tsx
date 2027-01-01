// Everything we know about one raw milk farm.

import { View } from "react-native";
import { DirectionsButtons } from "@/components/map/DirectionsButtons";
import { FarmHours } from "@/components/map/FarmHours";
import { RoundButton, Txt } from "@/components/ui/kit";
import { C, GUTTER } from "@/components/ui/theme";
import { aboutMiles, longDate, milesBetween, type RawMilkFarm } from "@/services/rawMilk";

interface FarmProps {
  farm: RawMilkFarm;
  you: { lat: number; lng: number } | null;
}

export function FarmHeader({ farm, you, onBack }: FarmProps & { onBack: () => void }) {
  const away = you
    ? `${aboutMiles(milesBetween(you.lat, you.lng, farm.lat, farm.lng))} away`
    : null;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        paddingHorizontal: GUTTER,
        paddingBottom: 14,
      }}
    >
      <View style={{ flex: 1 }}>
        <Txt
          size={21}
          weight={600}
          leading={1.25}
          tracking={-0.02}
          numberOfLines={2}
          accessibilityRole="header"
        >
          {farm.name}
        </Txt>
        <Txt size={15} color={C.muted}>
          {[away, farm.animals].filter(Boolean).join(" · ")}
        </Txt>
      </View>
      <RoundButton
        icon="close"
        label="Back to all farms"
        size={44}
        iconSize={20}
        onPress={onBack}
      />
    </View>
  );
}

export function FarmDetails({ farm }: { farm: RawMilkFarm }) {
  return (
    <View>
      <DirectionsButtons to={`${farm.address}, ${farm.postcode}`} />
      <View style={{ marginTop: 22, borderTopWidth: 1, borderTopColor: C.line }}>
        <Row>
          <FarmHours farmId={farm.id} />
        </Row>
        <Row>
          <Txt size={15} weight={600}>
            Address
          </Txt>
          <Txt size={15} color={C.muted} selectable>
            {farm.address}, {farm.postcode}
          </Txt>
        </Row>
        <Row>
          <Txt size={15} weight={600}>
            Hygiene check
          </Txt>
          <Txt size={15} color={C.muted}>
            {farm.hygiene ?? "No result in the Food Standards Agency list"}
            {farm.hygiene && farm.visited ? `, visited ${longDate(farm.visited)}` : ""}
          </Txt>
        </Row>
      </View>
    </View>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line }}>
      {children}
    </View>
  );
}
