// Outline map of the UK with every farm on the FSA raw milk list. Drawn
// as SVG so it needs no map provider and works in Expo Go.

import { memo, useState } from "react";
import { Pressable, View, type GestureResponderEvent } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";
import { Chip, Txt } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";
import { IRELAND_PATH, project, UK_PATH } from "@/data/uk-outline";
import { RAW_MILK_FARMS, type RawMilkFarm } from "@/services/rawMilk";

const HEIGHT = 380;
const DESIGN_WIDTH = 342;
const TAP_RADIUS = 34;

const POINTS = RAW_MILK_FARMS.map((farm) => ({ farm, ...project(farm.lat, farm.lng) }));

interface RawMilkMapProps {
  near: boolean;
  you: { lat: number; lng: number } | null;
  selected: RawMilkFarm | null;
  onSelect: (farm: RawMilkFarm) => void;
  onAll: () => void;
  onNear: () => void;
}

export function RawMilkMap({ near, you, selected, onSelect, onAll, onNear }: RawMilkMapProps) {
  const [width, setWidth] = useState(DESIGN_WIDTH);
  const me = you ? project(you.lat, you.lng) : null;
  const zoomed = near && me !== null;

  const k = zoomed ? 3.4 : 0.74;
  const tx = zoomed ? width / 2 - me.x * k : -6 * k + (width - DESIGN_WIDTH) / 2;
  const ty = zoomed ? HEIGHT / 2 - me.y * k : -16 * k;
  const pick = selected ? project(selected.lat, selected.lng) : null;

  function onTap(e: GestureResponderEvent) {
    const x = (e.nativeEvent.locationX - tx) / k;
    const y = (e.nativeEvent.locationY - ty) / k;
    let best: RawMilkFarm | null = null;
    let bestDistance = TAP_RADIUS / k;
    for (const p of POINTS) {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestDistance) {
        bestDistance = d;
        best = p.farm;
      }
    }
    if (best) onSelect(best);
  }

  return (
    <View
      style={{ height: HEIGHT, backgroundColor: C.mist, overflow: "hidden" }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <Pressable
        onPress={onTap}
        accessibilityRole="image"
        accessibilityLabel={`Map of ${RAW_MILK_FARMS.length} farms in the UK registered to sell raw milk. The closest ones are listed below.`}
        style={{ width: "100%", height: HEIGHT }}
      >
        <Svg width={width} height={HEIGHT} pointerEvents="none">
          <G transform={`translate(${tx} ${ty}) scale(${k})`}>
            <Land coast={1 / k} />
            <Pins r={(zoomed ? 6.5 : 3.25) / k} />
            {me ? (
              <>
                <Circle cx={me.x} cy={me.y} r={7.5 / k} fill={C.text} />
                <Circle cx={me.x} cy={me.y} r={3.5 / k} fill={C.white} />
              </>
            ) : null}
            {pick ? (
              <>
                <Circle cx={pick.x} cy={pick.y} r={(zoomed ? 15 : 11) / k} fill={C.deep} />
                <Circle cx={pick.x} cy={pick.y} r={(zoomed ? 11 : 7.5) / k} fill={C.deepFill} />
              </>
            ) : null}
          </G>
        </Svg>
      </Pressable>
      <View style={{ position: "absolute", right: 12, top: 12, gap: 8 }}>
        <Chip label="All UK" on={!zoomed} onPress={onAll} />
        <Chip label="Near me" on={zoomed} onPress={onNear} />
      </View>
      {zoomed ? null : (
        <View
          pointerEvents="none"
          style={{ position: "absolute", left: 12, top: 14, width: 96 }}
        >
          <Txt size={13} weight={600} color="#55555a" maxFontSizeMultiplier={1.5}>
            Not sold in Scotland
          </Txt>
        </View>
      )}
    </View>
  );
}

const Land = memo(function Land({ coast }: { coast: number }) {
  return (
    <>
      <Path d={IRELAND_PATH} fill="#eff2f3" />
      <Path
        d={UK_PATH}
        fill={C.white}
        stroke="#cfd8dc"
        strokeWidth={coast}
        strokeLinejoin="round"
      />
    </>
  );
});

const Pins = memo(function Pins({ r }: { r: number }) {
  return (
    <>
      {POINTS.map((p) => (
        <Circle key={p.farm.id} cx={p.x} cy={p.y} r={r} fill="#3f9a35" />
      ))}
    </>
  );
});
