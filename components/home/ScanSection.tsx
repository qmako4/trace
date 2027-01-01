import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { AmountSheet } from "@/components/food/AmountSheet";
import { Icon } from "@/components/ui/Icon";
import {
  cardStyle,
  Heading,
  PillButton,
  Press,
  RoundButton,
  ScoreDot,
  scoreText,
  Txt,
} from "@/components/ui/kit";
import { ProductImage } from "@/components/ui/ProductImage";
import { C, GUTTER } from "@/components/ui/theme";
import { useSavedProducts } from "@/hooks/useSavedProducts";
import { useScanHistory } from "@/hooks/useScan";
import { recentProducts } from "@/services/foodLog";
import type { ScanHistoryRow } from "@/types";

const HERO_WIDTH = 300;
const GAP = 14;

// x offset and width of each bar in the barcode graphic
const BARS: Array<[number, number]> = [
  [0, 3], [9, 3], [16, 1.5], [23.5, 7], [34.5, 1.5], [42, 3], [49, 1.5], [53.5, 5],
  [64.5, 3], [71.5, 5], [79.5, 5], [87.5, 1.5], [92, 1.5], [97.5, 5], [105.5, 3],
  [112.5, 3], [119.5, 5], [128.5, 7],
];

export function ScanSection() {
  const router = useRouter();
  const { rows } = useScanHistory();
  const recent = recentProducts(rows).slice(0, 10);
  const [adding, setAdding] = useState<ScanHistoryRow | null>(null);

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={HERO_WIDTH + GAP}
        contentContainerStyle={{ gap: GAP, paddingHorizontal: GUTTER }}
      >
        <Hero
          bg={C.deep}
          color={C.white}
          eyebrow="Ingredients"
          title={"Know every\ningredient"}
          button="Scan now"
          buttonBg={C.white}
          buttonColor={C.deep}
          onPress={() => router.navigate("/(tabs)/scan")}
          art={
            <Svg width={150} height={238} style={{ position: "absolute", right: 0, bottom: 0 }}>
              <G transform="translate(14 126)" opacity={0.92}>
                {BARS.map(([x, w]) => (
                  <Rect key={x} x={x} y={0} width={w} height={150} rx={0.6} fill={C.white} />
                ))}
              </G>
              <Rect x={0} y={170} width={150} height={2.5} rx={1.2} fill={C.deepFill} />
            </Svg>
          }
        />
        <Hero
          bg={C.sand}
          color={C.text}
          eyebrow="Calories"
          title={"Snap your\nmeal"}
          button="Take a photo"
          onPress={() => router.push("/photo-scan")}
          art={
            <Svg width={190} height={190} style={{ position: "absolute", right: -46, bottom: -46 }}>
              <G stroke="#ddd7cc" strokeWidth={13} fill="none">
                <Circle cx={95} cy={95} r={86} />
                <Circle cx={95} cy={95} r={64} />
                <Circle cx={95} cy={95} r={42} />
              </G>
              <G transform="rotate(-160 95 95)" strokeWidth={13} strokeLinecap="round" fill="none">
                <Path d="M181 95A86 86 0 0 1 95 181" stroke="#2f6b35" />
                <Path d="M159 95A64 64 0 0 1 95 159" stroke={C.text} />
                <Path d="M137 95A42 42 0 0 1 95 137" stroke="#b08a4e" />
              </G>
            </Svg>
          }
        />
        <Hero
          bg={C.mist}
          color={C.text}
          eyebrow="Map"
          title={"Fresh food\nnear you"}
          button="Open map"
          onPress={() => router.navigate("/(tabs)/map")}
          art={
            <Svg width={300} height={238} style={{ position: "absolute", right: 0, bottom: 0 }}>
              <G stroke="#cdd7dc" strokeWidth={7} fill="none">
                <Path d="M150 250C170 170 220 170 310 120M230 250C225 190 260 150 262-10M120 215C190 225 250 200 310 205" />
              </G>
              <Path
                d="M238 187s19-16 19-32a19 19 0 0 0-38 0c0 16 19 32 19 32z"
                fill={C.text}
              />
              <Circle cx={238} cy={155} r={7} fill={C.mist} />
            </Svg>
          }
        />
      </ScrollView>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: GUTTER,
          paddingTop: 16,
          minHeight: 60,
        }}
      >
        <Heading>Recent scans</Heading>
        {recent.length > 0 ? (
          <Press
            onPress={() => router.push("/scans")}
            accessibilityLabel="See all scans"
            style={{ minHeight: 44, justifyContent: "center" }}
          >
            <Txt size={14} color={C.muted}>
              See all
            </Txt>
          </Press>
        ) : null}
      </View>

      {recent.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: GAP, paddingHorizontal: GUTTER, paddingBottom: 4 }}
        >
          {recent.map((row) => (
            <RecentCard key={row.id} row={row} onAdd={() => setAdding(row)} />
          ))}
        </ScrollView>
      ) : (
        <View style={[cardStyle, { marginHorizontal: GUTTER, padding: 20, gap: 4 }]}>
          <Txt weight={600}>Nothing scanned yet</Txt>
          <Txt size={15} color={C.muted}>
            Scan a barcode on any packet and it will show up here.
          </Txt>
        </View>
      )}

      <AmountSheet item={adding} onClose={() => setAdding(null)} />
    </View>
  );
}

interface HeroProps {
  bg: string;
  color: string;
  eyebrow: string;
  title: string;
  button: string;
  buttonBg?: string;
  buttonColor?: string;
  onPress: () => void;
  art: React.ReactNode;
}

function Hero({ bg, color, eyebrow, title, button, buttonBg, buttonColor, onPress, art }: HeroProps) {
  return (
    <View
      style={{
        width: HERO_WIDTH,
        minHeight: 238,
        padding: 24,
        borderRadius: 26,
        overflow: "hidden",
        backgroundColor: bg,
      }}
    >
      <View
        pointerEvents="none"
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      >
        {art}
      </View>
      <Txt size={14} color={color} maxFontSizeMultiplier={1.6}>
        {eyebrow}
      </Txt>
      <Txt
        size={29}
        weight={600}
        leading={1.12}
        tracking={-0.04}
        color={color}
        accessibilityRole="header"
        maxFontSizeMultiplier={1.4}
        style={{ marginTop: 6, marginBottom: 20 }}
      >
        {title}
      </Txt>
      <PillButton
        label={button}
        onPress={onPress}
        bg={buttonBg}
        color={buttonColor}
        style={{ marginTop: "auto" }}
      />
    </View>
  );
}

function RecentCard({ row, onAdd }: { row: ScanHistoryRow; onAdd: () => void }) {
  const router = useRouter();
  const { isSaved, toggle } = useSavedProducts();
  const saved = isSaved(row.barcode);
  const name = row.product_name ?? "Unnamed product";
  return (
    <View style={[cardStyle, { width: 164, padding: 12 }]}>
      <Press
        onPress={() => router.push({ pathname: "/scan-result", params: { barcode: row.barcode } })}
        accessibilityLabel={`${name}, ${scoreText(row.score, row.partial_score)}`}
      >
        <View style={{ alignItems: "center" }}>
          <ProductImage uri={row.product_image_url} width={122} height={122} />
        </View>
        <Txt size={13} color={C.muted} numberOfLines={1} style={{ marginTop: 6 }}>
          {row.brand || "No brand listed"}
        </Txt>
        <Txt size={15} weight={600} numberOfLines={1}>
          {name}
        </Txt>
      </Press>
      <Press
        onPress={() =>
          toggle({
            barcode: row.barcode,
            name,
            brand: row.brand,
            imageUrl: row.product_image_url,
            score: row.score,
            partialScore: row.partial_score,
          })
        }
        accessibilityLabel={saved ? `Remove ${name} from saved` : `Save ${name}`}
        accessibilityState={{ selected: saved }}
        style={{
          position: "absolute",
          right: 4,
          top: 4,
          width: 44,
          height: 44,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name={saved ? "heart-fill" : "heart"} size={22} color={saved ? "#4f9f31" : C.text} />
      </Press>
      <View
        style={{
          marginTop: 10,
          minHeight: 44,
          borderRadius: 999,
          backgroundColor: C.fill,
          flexDirection: "row",
          alignItems: "center",
          gap: 7,
          paddingLeft: 13,
          paddingRight: 2,
        }}
      >
        <ScoreDot score={row.score} partial={row.partial_score} />
        <Txt
          size={14}
          weight={600}
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
          style={{ flex: 1 }}
        >
          {scoreText(row.score, row.partial_score)}
        </Txt>
        <RoundButton
          icon="plus"
          label={`Add ${name} to calories`}
          size={40}
          iconSize={20}
          bg={C.text}
          color={C.white}
          onPress={onAdd}
        />
      </View>
    </View>
  );
}
