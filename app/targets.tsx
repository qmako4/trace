// Daily goal and macros. Guests' targets stay on the phone.

import { useState } from "react";
import { ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Note, PillButton, RoundButton, Title, Txt } from "@/components/ui/kit";
import { C, FONT, GUTTER } from "@/components/ui/theme";
import { useDailyTargets, useSaveTargets, type Targets } from "@/hooks/useDailyTargets";

type Field = "kcal" | "protein_g" | "carbs_g" | "fat_g";

const FIELDS: Array<{ key: Field; label: string; unit: string; min: number; max: number }> = [
  { key: "kcal", label: "Calories", unit: "kcal", min: 1000, max: 5000 },
  { key: "protein_g", label: "Protein", unit: "g", min: 1, max: 500 },
  { key: "carbs_g", label: "Carbs", unit: "g", min: 1, max: 900 },
  { key: "fat_g", label: "Fat", unit: "g", min: 1, max: 400 },
];

export default function TargetsScreen() {
  const router = useRouter();
  const targets = useDailyTargets();
  const save = useSaveTargets();
  // Only what the user has typed; everything else shows the saved value.
  const [typed, setTyped] = useState<Partial<Record<Field, string>>>({});
  const [problem, setProblem] = useState<string | null>(null);
  const back = () => (router.canGoBack() ? router.back() : router.replace("/(tabs)/profile"));

  function onSave() {
    const changes: Partial<Targets> = {};
    for (const f of FIELDS) {
      const text = typed[f.key];
      if (text === undefined) continue;
      const n = Number(text);
      if (!Number.isInteger(n) || n < f.min || n > f.max) {
        setProblem(`${f.label} needs to be between ${f.min} and ${f.max} ${f.unit}.`);
        return;
      }
      changes[f.key] = n;
    }
    setProblem(null);
    save.mutate(changes, {
      onSuccess: back,
      onError: () => setProblem("That didn’t save. Check your connection and try again."),
    });
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ paddingTop: 8, paddingHorizontal: GUTTER, paddingBottom: 40 }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 18 }}>
          <RoundButton icon="chevron-left" label="Back" onPress={back} />
          <Title>Daily goal</Title>
        </View>
        {FIELDS.map((f) => (
          <View
            key={f.key}
            style={{
              minHeight: 64,
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              borderBottomWidth: 1,
              borderBottomColor: C.line,
            }}
          >
            <Txt weight={600} style={{ flex: 1 }}>
              {f.label}
            </Txt>
            <TextInput
              value={typed[f.key] ?? String(targets[f.key])}
              onChangeText={(v) => setTyped((t) => ({ ...t, [f.key]: v }))}
              keyboardType="number-pad"
              accessibilityLabel={`${f.label} in ${f.unit}`}
              selectTextOnFocus
              style={{
                minWidth: 90,
                minHeight: 48,
                paddingHorizontal: 14,
                borderRadius: 16,
                backgroundColor: C.fill,
                fontFamily: FONT[600],
                fontSize: 18,
                color: C.text,
                textAlign: "right",
              }}
            />
            <Txt size={15} color={C.muted} style={{ minWidth: 36 }}>
              {f.unit}
            </Txt>
          </View>
        ))}
        <Note style={{ marginTop: 14 }}>
          Trace starts everyone on the same numbers. They aren’t advice for you personally, so change
          them to suit.
        </Note>
        {problem ? (
          <Txt size={15} color={C.danger} style={{ marginTop: 12 }}>
            {problem}
          </Txt>
        ) : null}
        <PillButton
          full
          height={54}
          label="Save"
          disabled={save.isPending}
          onPress={onSave}
          style={{ marginTop: 22 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
