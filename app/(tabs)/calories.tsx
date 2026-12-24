// Calories: what's left today, two ways to add food, and today's list.

import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { PendingScansBanner } from "@/components/today/PendingScansBanner";
import { Icon, type IconName } from "@/components/ui/Icon";
import {
  Bar,
  cardStyle,
  deepCardStyle,
  Heading,
  Note,
  Press,
  RoundButton,
  Title,
  Txt,
} from "@/components/ui/kit";
import { ProductImage } from "@/components/ui/ProductImage";
import { useTabBarSpace } from "@/components/ui/TabBar";
import { C, GUTTER } from "@/components/ui/theme";
import { useDailyTargets } from "@/hooks/useDailyTargets";
import { useRemoveFood, useScanHistory } from "@/hooks/useScan";
import { aggregate } from "@/services/dailySummary";
import { eatenToday, isPhotoRow, rowKcal } from "@/services/foodLog";
import { useToast } from "@/store/toast";
import type { ScanHistoryRow } from "@/types";

const fmt = (n: number) => Math.round(n).toLocaleString("en-GB");

export default function Calories() {
  const router = useRouter();
  const bottom = useTabBarSpace();
  const { rows, isError } = useScanHistory();
  const targets = useDailyTargets();
  const today = eatenToday(rows);
  const sum = aggregate(today);
  const left = targets.kcal - sum.kcal;
  const macros = [
    { name: "Protein", value: sum.protein_g, target: targets.protein_g },
    { name: "Carbs", value: sum.carbs_g, target: targets.carbs_g },
    { name: "Fat", value: sum.fat_g, target: targets.fat_g },
  ];

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 6, paddingBottom: bottom + 28 }}
      >
        <View style={{ paddingHorizontal: GUTTER, paddingBottom: 18 }}>
          <Txt size={15} color={C.muted}>
            Today
          </Txt>
          <Title>Calories</Title>
        </View>

        <PendingScansBanner />

        <View style={{ paddingHorizontal: GUTTER }}>
          <View style={[deepCardStyle, { padding: 22 }]}>
            <View
              style={{ flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap" }}
            >
              <View accessible>
                <Txt size={15} weight={600} color={C.white}>
                  {left < 0 ? "kcal over" : "kcal left"}
                </Txt>
                <Txt
                  size={58}
                  weight={600}
                  leading={1.1}
                  tracking={-0.05}
                  color={C.white}
                  maxFontSizeMultiplier={1.3}
                >
                  {fmt(Math.abs(left))}
                </Txt>
              </View>
              <View accessible>
                <Txt size={14} weight={600} leading={1.5} color={C.white}>
                  {fmt(sum.kcal)} eaten
                </Txt>
                <Txt size={14} weight={600} leading={1.5} color={C.white}>
                  {fmt(targets.kcal)} goal
                </Txt>
              </View>
            </View>
            <View style={{ marginTop: 14 }}>
              <Bar pct={(sum.kcal / targets.kcal) * 100} height={12} />
            </View>
            <View style={{ flexDirection: "row", gap: 16, marginTop: 20 }}>
              {macros.map((m) => (
                <View key={m.name} style={{ flex: 1, gap: 6 }} accessible>
                  <Txt size={13} weight={600} color={C.white} maxFontSizeMultiplier={1.5}>
                    {m.name}
                  </Txt>
                  <Bar pct={(m.value / m.target) * 100} height={7} />
                  <Txt size={13} weight={600} color={C.white} maxFontSizeMultiplier={1.5}>
                    {m.value} g
                  </Txt>
                </View>
              ))}
            </View>
          </View>

          <View style={{ flexDirection: "row", gap: 12, marginTop: 14 }}>
            <AddTile icon="camera" label="Snap a meal" onPress={() => router.push("/photo-scan")} />
            <AddTile
              icon="scan"
              label="Scan a barcode"
              onPress={() => router.navigate("/(tabs)/scan")}
            />
          </View>

          <View style={{ marginTop: 26, marginBottom: 4 }}>
            <Heading>Eaten today</Heading>
          </View>
          {isError ? (
            <Txt size={15} color={C.danger}>
              We couldn’t load your account’s foods. Check your connection.
            </Txt>
          ) : null}
          {today.map((row) => (
            <Eaten key={row.id} row={row} />
          ))}
          {today.length === 0 && !isError ? (
            <Txt size={15} leading={1.5} color={C.muted}>
              Nothing yet. Snap a meal or scan a barcode to start.
            </Txt>
          ) : null}
          <Note style={{ marginTop: 16 }}>
            Photo results are always estimates and can be wrong. Barcode figures come from Open Food
            Facts.
          </Note>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function AddTile({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} style={[cardStyle, { flex: 1, padding: 16, gap: 12 }]}>
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: C.text,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name={icon} size={21} color={C.white} strokeWidth={1.7} />
      </View>
      <Txt weight={600}>{label}</Txt>
    </Press>
  );
}

function Eaten({ row }: { row: ScanHistoryRow }) {
  const remove = useRemoveFood();
  const show = useToast((s) => s.show);
  const photo = isPhotoRow(row);
  const name = row.product_name ?? "Unnamed product";
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: C.line,
      }}
    >
      <View
        style={{ width: 60, height: 60, borderRadius: 16, backgroundColor: C.fill, overflow: "hidden" }}
      >
        <ProductImage
          uri={row.product_image_url}
          width={60}
          height={60}
          fit={photo ? "cover" : "contain"}
          fallback={photo ? "camera" : "scan"}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Txt weight={600} numberOfLines={2}>
          {name}
        </Txt>
        <Txt size={14} color={C.muted}>
          {photo ? "Photo estimate" : `${Math.round((row.portions ?? 1) * 100)} g or ml`}
        </Txt>
      </View>
      <Txt weight={600}>
        {photo ? "About " : ""}
        {fmt(rowKcal(row))}
      </Txt>
      <View style={{ marginRight: -12 }}>
        <RoundButton
          icon="close"
          label={`Remove ${name}`}
          size={44}
          iconSize={18}
          bg="transparent"
          color={C.muted}
          disabled={remove.isPending}
          onPress={() =>
            remove.mutate(row, {
              onSuccess: () => show("Removed"),
              onError: () => show("Couldn’t remove that"),
            })
          }
        />
      </View>
    </View>
  );
}
