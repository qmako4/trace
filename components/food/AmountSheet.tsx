// "How much did you have?" Labels give calories per 100 g, so adding a
// product to the day always asks for the amount instead of guessing one.

import { useState } from "react";
import { View } from "react-native";
import { useAddFood, type FoodItem } from "@/hooks/useScan";
import { useToast } from "@/store/toast";
import { Chip, Heading, PillButton, RoundButton, Sheet, Txt } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";

const QUICK = [30, 50, 100, 200];

interface AmountSheetProps {
  item: FoodItem | null;
  unit?: "g" | "ml";
  onClose: () => void;
}

export function AmountSheet({ item, unit, onClose }: AmountSheetProps) {
  // Keep showing the last food while the sheet slides away.
  const [last, setLast] = useState(item);
  if (item && item !== last) setLast(item);
  const shown = item ?? last;
  return (
    <Sheet visible={item !== null} onClose={onClose}>
      {shown ? <Body key={shown.barcode} item={shown} unit={unit} onClose={onClose} /> : null}
    </Sheet>
  );
}

function Body({ item, unit, onClose }: { item: FoodItem; unit?: "g" | "ml"; onClose: () => void }) {
  const [amount, setAmount] = useState(100);
  const [failed, setFailed] = useState(false);
  const add = useAddFood();
  const show = useToast((s) => s.show);
  const u = unit ?? "g";
  const name = item.product_name ?? "this product";

  if (item.kcal === null) {
    return (
      <>
        <Heading size={24}>No calories listed</Heading>
        <Txt color={C.muted} leading={1.5} style={{ marginTop: 8 }}>
          Open Food Facts doesn’t have a calorie figure for {name}, so we can’t add it yet.
        </Txt>
        <PillButton full height={54} label="Got it" onPress={onClose} style={{ marginTop: 22 }} />
      </>
    );
  }

  const step = (by: number) => setAmount((a) => Math.max(5, Math.min(2000, a + by)));

  return (
    <>
      <Heading size={24}>How much did you have?</Heading>
      <Txt color={C.muted} style={{ marginTop: 4 }}>
        {name}
      </Txt>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 20,
        }}
      >
        <RoundButton icon="minus" label={`5 ${u} less`} size={52} onPress={() => step(-5)} />
        <View style={{ alignItems: "center", flex: 1 }}>
          <Txt size={40} weight={600} leading={1.15} tracking={-0.04} maxFontSizeMultiplier={1.4}>
            {amount} {u}
          </Txt>
          <Txt weight={600} accessibilityLiveRegion="polite">
            {Math.round((item.kcal * amount) / 100)} kcal
          </Txt>
        </View>
        <RoundButton icon="plus" label={`5 ${u} more`} size={52} onPress={() => step(5)} />
      </View>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          justifyContent: "center",
          marginTop: 18,
        }}
      >
        {QUICK.map((q) => (
          <Chip key={q} label={`${q} ${u}`} on={amount === q} onPress={() => setAmount(q)} />
        ))}
      </View>
      {failed ? (
        <Txt size={15} color={C.danger} style={{ marginTop: 14 }}>
          That didn’t save. Check your connection and try again.
        </Txt>
      ) : null}
      <PillButton
        full
        height={54}
        label="Add to today"
        disabled={add.isPending}
        style={{ marginTop: 22 }}
        onPress={() => {
          setFailed(false);
          add.mutate(
            { item, portions: amount / 100 },
            {
              onSuccess: () => {
                onClose();
                show("Added to today");
              },
              onError: () => setFailed(true),
            },
          );
        }}
      />
    </>
  );
}
