// A farm's pin: a dot from far away, a milk bottle closer in. The chosen
// farm is always a large, dark bottle.

import { View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { C } from "@/components/ui/theme";
import type { PinSize } from "@/services/mapRegion";

const HEIGHT = { small: 27, full: 38, selected: 48 };

const GLASS =
  "M11 7.5h10v6.2c0 2.4 5 4.6 5 10.3v17a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V24c0-5.7 5-7.9 5-10.3z";
const MILK = "M8.4 25.5h15.2V40.6a2 2 0 0 1-2 2H10.4a2 2 0 0 1-2-2z";

export function MilkBottle({ selected, size }: { selected: boolean; size: PinSize }) {
  if (size === "dot" && !selected) {
    return (
      <View style={{ width: 22, height: 22, alignItems: "center", justifyContent: "center" }}>
        <View
          style={{
            width: 12,
            height: 12,
            borderRadius: 6,
            borderWidth: 2,
            borderColor: C.white,
            backgroundColor: C.deep,
          }}
        />
      </View>
    );
  }
  const height = selected ? HEIGHT.selected : size === "full" ? HEIGHT.full : HEIGHT.small;
  const box = height + 6;
  return (
    <View style={{ width: box, height: box, alignItems: "center", justifyContent: "center" }}>
      <Svg width={(height * 32) / 48} height={height} viewBox="0 0 32 48">
        <Path
          d={GLASS}
          fill={selected ? C.deep : "#dff1fb"}
          stroke={C.deep}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <Path d={MILK} fill={selected ? C.deepFill : C.white} />
        <Rect
          x={9}
          y={2}
          width={14}
          height={6.5}
          rx={2}
          fill={C.accent}
          stroke={C.deep}
          strokeWidth={2.2}
        />
      </Svg>
    </View>
  );
}
