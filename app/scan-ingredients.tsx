// Rate a product from its ingredients list, with no barcode and no internet.
// The iPhone's own Scan Text reads the list into the box, and the score is
// worked out on the phone each time the text changes.

import { useMemo, useState } from "react";
import { Platform, ScrollView, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { EstimateCard } from "@/components/scan/EstimateCard";
import { IngredientCards } from "@/components/scan/IngredientCards";
import { ReasonCards } from "@/components/scan/ReasonCards";
import { Note, PillButton, RoundButton, Title, Txt } from "@/components/ui/kit";
import { C, FONT } from "@/components/ui/theme";
import { estimateFromIngredients, estimateReasons } from "@/services/ingredientEstimate";
import { checkFlags } from "@/services/ingredients";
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
  const estimate = useMemo(() => estimateFromIngredients(text), [text]);
  // Checks the whole text, because the score leaves out "may contain" wording.
  const hits = estimate
    ? checkFlags({ ...estimate.product, ingredients_text: cleanPackText(text) }, flags).hits
    : [];
  const back = () => (router.canGoBack() ? router.back() : router.replace("/(tabs)/trace"));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.fill }}>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 40 }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <RoundButton icon="chevron-left" label="Back" bg={C.white} onPress={back} />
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
          onChangeText={setText}
          autoFocus
          multiline
          autoCorrect={false}
          spellCheck={false}
          autoCapitalize="none"
          placeholder={Platform.OS === "ios" ? "Tap here to scan" : "Wheat flour, butter, sugar…"}
          placeholderTextColor={C.muted}
          accessibilityLabel="Ingredients list"
          style={{
            marginTop: 16,
            minHeight: 120,
            maxHeight: 190,
            borderRadius: 22,
            backgroundColor: C.white,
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

        {estimate ? (
          <>
            <ReasonCards reasons={estimateReasons(estimate)} />
            <IngredientCards
              key={estimate.product.ingredients_text}
              text={estimate.product.ingredients_text}
              fromPack={false}
            />
          </>
        ) : null}
        <Note style={{ marginTop: 16 }}>
          Check the list against the pack, and fix any mistakes in the box. Nothing you scan here
          leaves your phone or gets saved. Always check the pack itself for allergens.
        </Note>
      </ScrollView>
    </SafeAreaView>
  );
}
