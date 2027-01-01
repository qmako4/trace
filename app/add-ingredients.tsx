// Add the ingredients list from a pack. The iPhone's own Scan Text reads it
// with the camera into the text box, so no photo leaves the phone.

import { useState } from "react";
import { Platform, ScrollView, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Note, PillButton, RoundButton, Title, Txt } from "@/components/ui/kit";
import { C, FONT, GUTTER } from "@/components/ui/theme";
import { looksLikeIngredients } from "@/services/packIngredients";
import { useDeviceData } from "@/store/deviceData";

const STEPS =
  Platform.OS === "ios"
    ? [
        "Tap the box below, then tap it again.",
        "Choose Scan Text. It may be inside AutoFill.",
        "Point the camera at the ingredients list and tap Insert.",
        "Check it against the pack and fix any mistakes.",
      ]
    : ["Type or paste the ingredients list below.", "Check it against the pack."];

export default function AddIngredients() {
  const router = useRouter();
  const { barcode, name } = useLocalSearchParams<{ barcode: string; name?: string }>();
  const existing = useDeviceData((s) => (barcode ? s.packIngredients[barcode] : undefined));
  const setPackIngredients = useDeviceData((s) => s.setPackIngredients);
  const [text, setText] = useState(existing ?? "");
  const [problem, setProblem] = useState(false);
  const back = () => (router.canGoBack() ? router.back() : router.replace("/(tabs)/trace"));

  function save() {
    if (!barcode || !looksLikeIngredients(text)) {
      setProblem(true);
      return;
    }
    setPackIngredients(barcode, text.trim());
    back();
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 40 }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <RoundButton icon="chevron-left" label="Back" onPress={back} />
          <View style={{ flex: 1 }}>
            <Title>Add the ingredients</Title>
          </View>
        </View>
        {name ? (
          <Txt color={C.muted} style={{ marginTop: 14 }}>
            {name}
          </Txt>
        ) : null}
        <View style={{ gap: 6, marginTop: 14 }}>
          {STEPS.map((step, i) => (
            <Txt key={step}>
              {i + 1}. {step}
            </Txt>
          ))}
        </View>
        <TextInput
          value={text}
          onChangeText={(v) => {
            setText(v);
            setProblem(false);
          }}
          multiline
          scrollEnabled={false}
          autoCorrect={false}
          autoCapitalize="none"
          placeholder="Wheat flour, butter, sugar…"
          placeholderTextColor={C.muted}
          accessibilityLabel="Ingredients list"
          style={{
            marginTop: 18,
            minHeight: 170,
            borderRadius: 22,
            backgroundColor: C.fill,
            padding: 18,
            fontFamily: FONT[500],
            fontSize: 16,
            color: C.text,
            textAlignVertical: "top",
          }}
        />
        {problem ? (
          <Txt size={15} color={C.danger} style={{ marginTop: 10 }}>
            Add at least one ingredient first.
          </Txt>
        ) : null}
        <PillButton full height={54} label="Work out the score" onPress={save} style={{ marginTop: 18 }} />
        {existing && barcode ? (
          <PillButton
            full
            height={52}
            label="Remove what I added"
            bg={C.fill}
            color={C.text}
            onPress={() => {
              setPackIngredients(barcode, null);
              back();
            }}
            style={{ marginTop: 8 }}
          />
        ) : null}
        <Note style={{ marginTop: 14 }}>
          This is kept on this phone only. Always check the pack itself for allergens.
        </Note>
      </ScrollView>
    </SafeAreaView>
  );
}
