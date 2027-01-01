import { View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { Press, Txt } from "@/components/ui/kit";
import { C, GUTTER } from "@/components/ui/theme";
import { aboutMiles, farmHours, type RawMilkFarm } from "@/services/rawMilk";

interface FarmRowProps {
  farm: RawMilkFarm;
  miles: number | null;
  onPress: () => void;
}

export function FarmRow({ farm, miles, onPress }: FarmRowProps) {
  const facts = [
    miles === null ? farm.postcode : aboutMiles(miles),
    farm.animals,
    farmHours(farm.id) ? "Opening times" : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <Press
      onPress={onPress}
      accessibilityLabel={`${farm.name}, ${facts}`}
      style={{
        minHeight: 68,
        marginHorizontal: GUTTER,
        paddingVertical: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        borderBottomWidth: 1,
        borderBottomColor: C.line,
      }}
    >
      <View
        style={{
          width: 42,
          height: 42,
          borderRadius: 21,
          backgroundColor: C.fill,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name="milk" size={21} color={C.text} strokeWidth={1.7} />
      </View>
      <View style={{ flex: 1 }}>
        <Txt weight={600} leading={1.3} numberOfLines={2}>
          {farm.name}
        </Txt>
        <Txt size={14} color={C.muted}>
          {facts}
        </Txt>
      </View>
      <Icon name="chevron-right" size={18} color={C.muted} strokeWidth={2} />
    </Press>
  );
}
