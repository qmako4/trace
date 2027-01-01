// Rate a product from its ingredients list, with no barcode and no internet.
// The iPhone's own Scan Text reads the list into the box, and the score is
// worked out on the phone each time the text changes.

import { useMemo, useState } from "react";
import { Platform, ScrollView, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { EstimateCard } from "@/components/scan/EstimateCard";
import { ExpandRow, Heading, Note, PillButton, RoundButton, Title, Txt } from "@/components/ui/kit";
import { C, FONT, GUTTER } from "@/components/ui/theme";
import { estimateFromIngredients } from "@/services/ingredientEstimate";
import { checkFlags, parseIngredients } from "@/services/ingredients";
import { cleanPackText } from "@/services/packIngredients";
import { useDeviceData } from "@/store/deviceData";

const STEPS =
  Platform.OS === "ios"
    ? [
        "Tap the box, then choose Scan Text. It may be inside AutoFill.",
        "Point the camera at the ingredients list.",
        "Tap Insert, and the score appears here.",
      ]
    : ["Type or paste the ingredients list, and the score appears here."];

export default function ScanIngredients() {
  const router = useRouter();
  const flags = useDeviceData((s) => s.flags);
  const [text, setText] = useState("");
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const estimate = useMemo(() => estimateFromIngredients(text), [text]);
  const ingredients = estimate ? parseIngredients(estimate.product.ingredients_text) : [];
  // Checks the whole text, because the score leaves out "may contain" wording.
  const hits = estimate
    ? checkFlags({ ...estimate.product, ingredients_text: cleanPackText(text) }, flags).hits
    : [];
  const back = () => (router.canGoBack() ? router.back() : router.replace("/(tabs)/trace"));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 40 }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <RoundButton icon="chevron-left" label="Back" onPress={back} />
          <View style={{ flex: 1 }}>
            <Title>Scan the ingredients</Title>
          </View>
        </View>

        {estimate ? (
          <EstimateCard estimate={estimate} />
        ) : (
          <View style={{ gap: 6, marginTop: 16 }}>
            {STEPS.map((step, i) => (
              <Txt key={step}>{STEPS.length > 1 ? `${i + 1}. ${step}` : step}</Txt>
            ))}
          </View>
        )}

        {hits.length > 0 ? (
          <View
            accessible
            style={{ marginTop: 12, borderRadius: 18, backgroundColor: C.text, padding: 16 }}
          >
            {hits.map((h) => (
              <Txt key={h.flag} size={15} color={C.white}>
                {h.kind === "contains" ? "Contains" : "May contain"} {h.flag.toLowerCase()}. You
                asked us to flag this.
              </Txt>
            ))}
          </View>
        ) : null}

        <TextInput
          value={text}
          onChangeText={(v) => {
            setText(v);
            setOpen({});
          }}
          autoFocus
          multiline
          autoCorrect={false}
          spellCheck={false}
          autoCapitalize="none"
          placeholder="Tap here to scan"
          placeholderTextColor={C.muted}
          accessibilityLabel="Ingredients list"
          style={{
            marginTop: 16,
            minHeight: 120,
            maxHeight: 190,
            borderRadius: 22,
            backgroundColor: C.fill,
            padding: 18,
            paddingTop: 18,
            fontFamily: FONT[500],
            fontSize: 16,
            color: C.text,
            textAlignVertical: "top",
          }}
        />

        {text.trim().length > 0 ? (
          <PillButton
            full
            height={52}
            label={estimate ? "Scan another" : "Clear and try again"}
            onPress={() => setText("")}
            style={{ marginTop: 12 }}
          />
        ) : null}
        {!estimate && text.trim().length > 12 ? (
          <Txt size={15} color={C.muted} style={{ marginTop: 12 }}>
            We can’t rate this text. Make sure it’s the ingredients list, in English. We don’t score
            alcohol, baby milk, or salt and sugar on their own.
          </Txt>
        ) : null}

        {ingredients.length > 0 ? (
          <View style={{ marginTop: 26 }}>
            <Heading>What we read</Heading>
            <Note>Check this against the pack. Fix any mistakes in the box above.</Note>
            {ingredients.map((g, i) => (
              <ExpandRow
                key={i}
                title={g.name}
                subtitle={g.additive ? "Additive" : undefined}
                detail={g.detail}
                open={!!open[i]}
                onToggle={() => setOpen((o) => ({ ...o, [i]: !o[i] }))}
              />
            ))}
          </View>
        ) : null}
        <Note style={{ marginTop: 16 }}>
          Nothing you scan here leaves your phone. Always check the pack itself for allergens.
        </Note>
      </ScrollView>
    </SafeAreaView>
  );
}
