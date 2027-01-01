// Tap water and bottled water. There is no real test data behind this
// yet, so every row says "Sample" and no result figure is shown.

import { useState } from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { AreaPill, AreaSheet } from "@/components/ui/AreaPicker";
import { Icon } from "@/components/ui/Icon";
import {
  cardStyle,
  deepCardStyle,
  ExpandRow,
  Heading,
  Note,
  SampleTag,
  Txt,
} from "@/components/ui/kit";
import { C, GUTTER } from "@/components/ui/theme";
import { useLocation } from "@/store/location";

// Limits: The Water Supply (Water Quality) Regulations 2016 (England).
const ROWS = [
  {
    name: "Nitrate",
    limit: "Legal limit: 50 mg per litre",
    info: "Found naturally in soil and also used in fertiliser.",
  },
  {
    name: "Lead",
    limit: "Legal limit: 10 µg per litre",
    info: "Can come from old lead pipes in and around a home.",
  },
  {
    name: "Copper",
    limit: "Legal limit: 2 mg per litre",
    info: "Can come from copper pipes in a home.",
  },
  {
    name: "Fluoride",
    limit: "Legal limit: 1.5 mg per litre",
    info: "Found naturally in water. It is also added in some areas.",
  },
  {
    name: "Hardness",
    limit: "No legal limit",
    info: "How much calcium and magnesium is in the water. Hard water leaves limescale.",
  },
];

export function WaterSection() {
  const city = useLocation((s) => s.city);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [picking, setPicking] = useState(false);

  return (
    <View style={{ paddingHorizontal: GUTTER }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <View style={{ flex: 1 }}>
          <Heading size={20}>Tap water near you</Heading>
        </View>
        <AreaPill onPress={() => setPicking(true)} />
      </View>

      <View
        style={[
          deepCardStyle,
          { marginTop: 12, minHeight: 196, paddingVertical: 22, paddingHorizontal: 24 },
        ]}
      >
        <Svg
          width={230}
          height={230}
          pointerEvents="none"
          style={{ position: "absolute", right: -62, top: -34 }}
        >
          <Circle cx={115} cy={115} r={16} fill={C.deepFill} />
          {[
            [38, 2.5, 0.8],
            [62, 2, 0.5],
            [87, 1.5, 0.3],
            [112, 1.2, 0.18],
          ].map(([r, w, o]) => (
            <Circle
              key={r}
              cx={115}
              cy={115}
              r={r}
              stroke={C.deepFill}
              strokeWidth={w}
              opacity={o}
              fill="none"
            />
          ))}
        </Svg>
        <Txt size={14} color={C.white}>
          {city ?? "No area chosen"}
        </Txt>
        <Txt
          size={29}
          weight={600}
          leading={1.12}
          tracking={-0.04}
          color={C.white}
          maxFontSizeMultiplier={1.4}
          style={{ marginTop: 6, marginBottom: 18 }}
        >
          {"Your water\nresult"}
        </Txt>
        <Txt size={15} color={C.white} style={{ marginTop: "auto" }}>
          Shows here once real test data is added.
        </Txt>
      </View>

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "baseline",
          justifyContent: "space-between",
          marginTop: 24,
        }}
      >
        <Heading>What’s in it</Heading>
        <Txt size={14} color={C.muted}>
          Tap to learn more
        </Txt>
      </View>
      {ROWS.map((r) => (
        <ExpandRow
          key={r.name}
          title={r.name}
          subtitle={r.limit}
          tag={<SampleTag />}
          detail={r.info}
          open={!!open[r.name]}
          onToggle={() => setOpen((o) => ({ ...o, [r.name]: !o[r.name] }))}
        />
      ))}
      <Note style={{ marginTop: 14 }}>
        The limits are the real legal limits for England. The results are placeholders until real
        test data is added.
      </Note>

      <View style={{ marginTop: 28 }}>
        <Heading>Best bottled waters in the UK</Heading>
      </View>
      <View style={[cardStyle, { marginTop: 12, paddingVertical: 4, paddingHorizontal: 16 }]}>
        {[1, 2, 3, 4].map((n) => (
          <View
            key={n}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingVertical: 12,
              borderTopWidth: n > 1 ? 1 : 0,
              borderTopColor: C.line,
            }}
          >
            <Txt size={18} weight={600} style={{ minWidth: 18 }}>
              {n}
            </Txt>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: C.fill,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="bottle" size={26} color={C.text} strokeWidth={1.6} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt weight={600}>Water brand {n}</Txt>
              <Txt size={14} color={C.muted}>
                Score shows here
              </Txt>
            </View>
            <SampleTag />
          </View>
        ))}
      </View>
      <Note style={{ marginTop: 14 }}>
        No waters have been ranked yet. We’ll show how the ranking works before any brand appears.
      </Note>

      <AreaSheet visible={picking} onClose={() => setPicking(false)} />
    </View>
  );
}
