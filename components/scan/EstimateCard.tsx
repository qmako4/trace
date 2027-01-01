// The score for a scanned ingredients list. Looks like ScoreCard, but says
// clearly that it's an estimate.

import { View } from "react-native";
import { PenaltyNote } from "./ScoreCard";
import { Txt } from "@/components/ui/kit";
import { Ring } from "@/components/ui/Ring";
import { C, scoreLevel } from "@/components/ui/theme";
import type { IngredientEstimate } from "@/services/ingredientEstimate";

export function EstimateCard({ estimate }: { estimate: IngredientEstimate }) {
  const { score, breakdown } = estimate.score;
  const level = scoreLevel(score);
  const { name } = breakdown.type;
  const known = name !== "Other food" && name !== "Drink";
  return (
    <View style={{ marginTop: 16, backgroundColor: C.white, borderRadius: 24, padding: 18 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 18 }}>
        <View accessible accessibilityLabel={`Estimated score ${score} out of 100, ${level.word}`}>
          <Ring size={112} stroke={11} value={score} color={level.color} trackColor={C.line}>
            <Txt size={38} weight={700} leading={1.1} tracking={-0.04} maxFontSizeMultiplier={1.1}>
              {score}
            </Txt>
            <Txt size={13} leading={1.2} color={C.muted} maxFontSizeMultiplier={1.1}>
              out of 100
            </Txt>
          </Ring>
        </View>
        <View style={{ flex: 1, alignItems: "flex-start" }}>
          <Txt size={14} color={C.muted}>
            {known ? "Looks like" : "Type of food"}
          </Txt>
          <Txt size={22} weight={700} leading={1.2} tracking={-0.03}>
            {known ? name : "We can’t tell"}
          </Txt>
          <View
            style={{
              marginTop: 8,
              minHeight: 30,
              paddingHorizontal: 14,
              paddingVertical: 3,
              borderRadius: 999,
              backgroundColor: level.color,
              justifyContent: "center",
            }}
          >
            <Txt size={14} weight={700} color={level.on}>
              {level.word}, estimate
            </Txt>
          </View>
        </View>
      </View>
      <PenaltyNote points={estimate.score.additivePenalty} />
      <Txt size={15} color={C.muted} style={{ marginTop: 14 }}>
        Estimated from the ingredients only. We guess the sugar and salt from their place in the
        list. Scan the barcode for a fuller score.
      </Txt>
    </View>
  );
}
