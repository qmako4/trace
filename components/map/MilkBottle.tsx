// Milk bottle pin. With a count it stands for several farms close together.

import { View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { Txt } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";

const GLASS =
  "M11 7.5h10v6.2c0 2.4 5 4.6 5 10.3v17a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V24c0-5.7 5-7.9 5-10.3z";
const MILK = "M8.4 25.5h15.2V40.6a2 2 0 0 1-2 2H10.4a2 2 0 0 1-2-2z";

export function MilkBottle({ selected, count }: { selected: boolean; count: number }) {
  const many = count > 1;
  const height = selected ? 46 : many ? 42 : 36;
  return (
    <View style={{ width: 52, height: 52, alignItems: "center", justifyContent: "center" }}>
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
      {many ? (
        <View
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            minWidth: 24,
            height: 24,
            paddingHorizontal: 5,
            borderRadius: 12,
            borderWidth: 2,
            borderColor: C.white,
            backgroundColor: C.deep,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Txt size={12} weight={700} color={C.white} leading={1.3} allowFontScaling={false}>
            {count}
          </Txt>
        </View>
      ) : null}
    </View>
  );
}
