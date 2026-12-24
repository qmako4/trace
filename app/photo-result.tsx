// The estimate for one meal photo.

import { useState } from "react";
import { Image, ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { cardStyle, Heading, PillButton, RoundButton, Txt } from "@/components/ui/kit";
import { C, GUTTER } from "@/components/ui/theme";
import { useLogScan } from "@/hooks/useLogScan";
import { useAddFood } from "@/hooks/useScan";
import { isExampleResult, usePendingScans, type PendingScan } from "@/store/pendingScans";
import { useToast } from "@/store/toast";
import type { PhotoFoodResult } from "@/types";

export default function PhotoResult() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const scan = usePendingScans((s) => s.scans.find((x) => x.id === id));
  const back = () => (router.canGoBack() ? router.back() : router.replace("/(tabs)/calories"));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.white }}>
      <View style={{ paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 12 }}>
        <RoundButton icon="chevron-left" label="Back" onPress={back} />
      </View>
      {scan?.result ? (
        <Estimate scan={scan} result={scan.result} onDone={back} />
      ) : (
        <View style={{ paddingHorizontal: GUTTER }}>
          <Heading size={24}>Nothing to show</Heading>
          <Txt color={C.muted} style={{ marginTop: 8 }}>
            This photo has already been added or dismissed.
          </Txt>
        </View>
      )}
    </SafeAreaView>
  );
}

function Estimate({
  scan,
  result,
  onDone,
}: {
  scan: PendingScan;
  result: PhotoFoodResult;
  onDone: () => void;
}) {
  const router = useRouter();
  const dismiss = usePendingScans((s) => s.dismiss);
  const show = useToast((s) => s.show);
  const addFood = useAddFood();
  const logScan = useLogScan();
  const [failed, setFailed] = useState(false);
  const example = isExampleResult(result);
  const busy = addFood.isPending || logScan.isPending;

  async function add() {
    setFailed(false);
    try {
      if (scan.scanId) {
        // Signed in: the photo already has a row, so mark it as eaten.
        await logScan.mutateAsync(scan.scanId);
      } else {
        await addFood.mutateAsync({
          portions: 1,
          item: {
            barcode: `photo-${scan.startedAt}`,
            product_name: result.title,
            brand: "Photo scan",
            score: null,
            nova_classification: null,
            product_image_url: scan.imageUri,
            kcal: Math.round(result.calories_estimate),
            protein_g: result.macros.protein_g,
            carbs_g: result.macros.carbs_g,
            fat_g: result.macros.fat_g,
          },
        });
      }
      dismiss(scan.id);
      show("Added to today");
      onDone();
    } catch {
      setFailed(true);
    }
  }

  const macros = [
    ["Protein", result.macros.protein_g],
    ["Carbs", result.macros.carbs_g],
    ["Fat", result.macros.fat_g],
  ] as const;

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 30 }}>
      <Image
        source={{ uri: scan.imageUri }}
        accessibilityLabel="Your meal photo"
        style={{ width: "100%", height: 240, borderRadius: 26, backgroundColor: C.fill }}
        resizeMode="cover"
      />
      {example ? (
        <View style={{ marginTop: 16, borderRadius: 18, backgroundColor: C.text, padding: 16 }}>
          <Txt size={15} color={C.white}>
            This is an example, not your meal. Photo estimates aren’t switched on in this version
            yet, so it can’t be added to your day.
          </Txt>
        </View>
      ) : null}
      <Txt size={14} color={C.muted} style={{ marginTop: 18 }}>
        {example ? "Example" : "Looks like"}
      </Txt>
      <Txt size={26} weight={600} leading={1.2} tracking={-0.03} accessibilityRole="header">
        {result.title}
      </Txt>
      <Txt size={18} weight={600} style={{ marginTop: 4 }}>
        About {Math.round(result.calories_estimate)} kcal
      </Txt>
      <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
        {macros.map(([name, grams]) => (
          <View key={name} accessible style={[cardStyle, { flex: 1, padding: 12 }]}>
            <Txt size={13} color={C.muted} maxFontSizeMultiplier={1.5}>
              {name}
            </Txt>
            <Txt weight={600} maxFontSizeMultiplier={1.5}>
              ~{Math.round(grams)} g
            </Txt>
          </View>
        ))}
      </View>
      <Txt color={C.muted} leading={1.5} style={{ marginTop: 14 }}>
        {example
          ? "Real results will be estimates from your photo, so they can be wrong."
          : "This is an estimate from your photo, so it can be wrong."}
      </Txt>
      {failed ? (
        <Txt size={15} color={C.danger} style={{ marginTop: 10 }}>
          That didn’t save. Check your connection and try again.
        </Txt>
      ) : null}
      <View style={{ gap: 8, marginTop: 22 }}>
        {example ? null : (
          <PillButton full height={54} label="Add to today" disabled={busy} onPress={add} />
        )}
        <PillButton
          full
          height={52}
          label="Take another photo"
          bg={C.fill}
          color={C.text}
          onPress={() => {
            dismiss(scan.id);
            router.replace("/photo-scan");
          }}
        />
      </View>
    </ScrollView>
  );
}
