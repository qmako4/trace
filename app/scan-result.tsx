// One product: score, flagged ingredients, ingredients and nutrition.

import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { AmountSheet } from "@/components/food/AmountSheet";
import { IngredientCards } from "@/components/scan/IngredientCards";
import { OffAttribution } from "@/components/scan/OffAttribution";
import { ReasonCards } from "@/components/scan/ReasonCards";
import { ScoreCard, type ScoreGap } from "@/components/scan/ScoreCard";
import { Icon } from "@/components/ui/Icon";
import {
  cardStyle,
  Heading,
  Note,
  PillButton,
  RoundButton,
  Txt,
} from "@/components/ui/kit";
import { ProductImage } from "@/components/ui/ProductImage";
import { C, GUTTER } from "@/components/ui/theme";
import { Toast } from "@/components/ui/Toast";
import { useSavedProducts } from "@/hooks/useSavedProducts";
import { foodItemFrom, useScan, type FoodItem, type ScanResult } from "@/hooks/useScan";
import {
  checkFlags,
  isDrink,
  nutritionTiles,
  type FlagHit,
  type NutrientLevel,
} from "@/services/ingredients";
import { isScored } from "@/services/foodTypes";
import { reasonsFor } from "@/services/reasons";
import { ProductNotFoundError } from "@/services/openFoodFacts";
import { useDeviceData } from "@/store/deviceData";

export default function ScanResultScreen() {
  const router = useRouter();
  const { barcode } = useLocalSearchParams<{ barcode: string }>();
  const { mutate, data, error } = useScan();
  const pack = useDeviceData((s) => (barcode ? s.packIngredients[barcode] : undefined));
  const lastLookup = useRef<string | null>(null);

  // Looks it up again after the person adds or changes the ingredients.
  useEffect(() => {
    const key = `${barcode}|${pack ?? ""}`;
    if (!barcode || lastLookup.current === key) return;
    lastLookup.current = key;
    mutate({ barcode });
  }, [barcode, pack, mutate]);

  const back = () => (router.canGoBack() ? router.back() : router.replace("/(tabs)/trace"));

  if (barcode && data) return <Result barcode={barcode} result={data} onBack={back} />;

  const missing = error instanceof ProductNotFoundError;
  const failed = !!error || !barcode;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.white, paddingHorizontal: GUTTER }}>
      <View style={{ paddingTop: 8 }}>
        <RoundButton icon="chevron-left" label="Back" onPress={back} />
      </View>
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 10 }}>
        {failed ? (
          <>
            <Heading size={22}>
              {missing ? "We don’t know this one yet" : "We couldn’t look that up"}
            </Heading>
            <Txt color={C.muted} style={{ textAlign: "center" }}>
              {missing
                ? `Barcode ${barcode} isn’t in Open Food Facts. You can scan the ingredients list on the pack instead.`
                : "Check your connection and the number, then try again."}
            </Txt>
            {missing ? (
              <PillButton
                label="Scan the ingredients"
                onPress={() => router.replace("/scan-ingredients")}
                style={{ alignSelf: "center", marginTop: 8 }}
              />
            ) : null}
            {barcode && !missing ? (
              <PillButton
                label="Try again"
                onPress={() => mutate({ barcode })}
                style={{ alignSelf: "center", marginTop: 8 }}
              />
            ) : null}
          </>
        ) : (
          <>
            <ActivityIndicator color={C.text} />
            <Txt color={C.muted}>Looking it up…</Txt>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const LEVEL_COLOR: Record<NutrientLevel, string> = {
  Low: "#27801a",
  Medium: "#f2b632",
  High: "#c84a17",
};

function Result({
  barcode,
  result,
  onBack,
}: {
  barcode: string;
  result: ScanResult;
  onBack: () => void;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { product, score, partial } = result;
  const item = foodItemFrom(result, barcode);
  const flags = useDeviceData((s) => s.flags);
  const { isSaved, toggle } = useSavedProducts();
  const [adding, setAdding] = useState<FoodItem | null>(null);

  const name = product.product_name || "Unnamed product";
  const saved = isSaved(barcode);
  const unit = isDrink(product) ? "ml" : "g";
  const gap: ScoreGap | null = score
    ? null
    : !isScored(product)
      ? "not_scored"
      : product.nova_group === null
        ? "processing"
        : "figures";
  const addIngredients = () =>
    router.push({ pathname: "/add-ingredients", params: { barcode, name } });

  return (
    <View style={{ flex: 1, backgroundColor: C.fill }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        <View
          style={{
            paddingTop: insets.top + 8,
            paddingHorizontal: 16,
            paddingBottom: 16,
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", zIndex: 1 }}>
            <RoundButton icon="chevron-left" label="Back" bg={C.white} onPress={onBack} />
            <RoundButton
              icon={saved ? "heart-fill" : "heart"}
              label={saved ? "Remove from saved" : "Save product"}
              bg={C.white}
              color={saved ? "#4f9f31" : C.text}
              onPress={() =>
                toggle({
                  barcode,
                  name,
                  brand: item.brand,
                  imageUrl: item.product_image_url,
                  score: item.score,
                  partialScore: item.partial_score,
                })
              }
            />
          </View>
          <View style={{ alignItems: "center", marginTop: -30 }}>
            <ProductImage
              uri={item.product_image_url}
              label={`${name} pack`}
              width={168}
              height={168}
            />
          </View>
        </View>

        <View style={{ paddingHorizontal: 16 }}>
          <ScoreCard
            name={name}
            brand={product.brands}
            score={score}
            partial={partial}
            gap={gap}
            fromPack={!!product.from_pack}
            onAddIngredients={addIngredients}
          />
          <Flags product={product} flags={flags} />
          <ReasonCards reasons={reasonsFor(product)} />

          <View
            style={{
              marginTop: 12,
              minHeight: 56,
              borderRadius: 999,
              backgroundColor: C.white,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingLeft: 20,
              paddingRight: 8,
              paddingVertical: 6,
              gap: 8,
            }}
          >
            <Txt size={15} weight={600} style={{ flex: 1 }}>
              {item.kcal === null ? (
                "No calories listed"
              ) : (
                <>
                  {item.kcal} kcal{" "}
                  <Txt size={15} color={C.muted}>
                    per 100 {unit}
                  </Txt>
                </>
              )}
            </Txt>
            <RoundButton
              icon="plus"
              label="Add to calories"
              size={44}
              iconSize={22}
              bg={C.text}
              color={C.white}
              onPress={() => setAdding(item)}
            />
          </View>

          <IngredientCards text={product.ingredients_text} fromPack={!!product.from_pack} />

          <View style={{ marginTop: 26 }}>
            <Heading>Nutrition</Heading>
            <Txt size={14} color={C.muted}>
              Per 100 {unit}
            </Txt>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
            {nutritionTiles(product).map((n) => (
              <View
                key={n.name}
                accessible
                style={[
                  cardStyle,
                  { flexGrow: 1, flexBasis: "45%", paddingVertical: 14, paddingHorizontal: 16 },
                ]}
              >
                <Txt size={14} color={C.muted}>
                  {n.name}
                </Txt>
                <Txt size={22} weight={600} tracking={-0.03}>
                  {n.value === null ? "–" : `${Number(n.value.toFixed(1))} g`}
                </Txt>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 }}>
                  {n.level ? (
                    <View
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: 5,
                        backgroundColor: LEVEL_COLOR[n.level],
                      }}
                    />
                  ) : null}
                  <Txt size={14} weight={600}>
                    {n.level ?? "Not listed"}
                  </Txt>
                </View>
              </View>
            ))}
          </View>
          <Note style={{ marginTop: 14 }}>
            Low, medium and high use the UK front-of-pack label cut-offs.
          </Note>
        </View>
        <OffAttribution barcode={barcode} />
      </ScrollView>
      <AmountSheet item={adding} unit={unit} onClose={() => setAdding(null)} />
      <Toast />
    </View>
  );
}

function hitText(hits: FlagHit[]): string {
  const list = (kind: FlagHit["kind"]) =>
    hits
      .filter((h) => h.kind === kind)
      .map((h) => {
        const label = h.flag.toLowerCase();
        const words = h.words.filter((w) => w !== label);
        return words.length > 0 ? `${label} (${words.join(", ")})` : label;
      })
      .join(" and ");
  const contains = list("contains");
  const may = list("may_contain");
  return [contains && `Contains ${contains}.`, may && `May contain ${may}.`]
    .filter(Boolean)
    .join(" ");
}

function Flags({ product, flags }: { product: ScanResult["product"]; flags: FlagHit["flag"][] }) {
  if (flags.length === 0) return null;
  const { hits, notFound, canCheck } = checkFlags(product, flags);
  const names = (list: string[]) => list.join(" or ").toLowerCase();
  return (
    <>
      {hits.length > 0 ? (
        <View
          accessible
          style={{
            marginTop: 14,
            borderRadius: 18,
            backgroundColor: C.text,
            paddingVertical: 13,
            paddingHorizontal: 16,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
          }}
        >
          <Icon name="flag" size={22} color={C.white} strokeWidth={1.7} />
          <Txt size={15} color={C.white} style={{ flex: 1 }}>
            {hitText(hits)} You asked us to flag this.
          </Txt>
        </View>
      ) : null}
      {!canCheck ? (
        <Note style={{ marginTop: 12 }}>
          There’s no ingredients list here, so we can’t check for {names(flags)}. Check the pack.
        </Note>
      ) : notFound.length > 0 ? (
        <Note style={{ marginTop: 12 }}>
          We didn’t spot {names(notFound)} in the listed ingredients, but lists can be out of date
          or incomplete. Always check the pack.
        </Note>
      ) : null}
    </>
  );
}
