// The score for a scanned ingredients list, and the reasons behind it.

import { View } from "react-native";
import { cardStyle, Note, Txt } from "@/components/ui/kit";
import { C, scoreLevel } from "@/components/ui/theme";
import { estimateReasons, type IngredientEstimate } from "@/services/ingredientEstimate";

export function EstimateCard({ estimate }: { estimate: IngredientEstimate }) {
  const { score } = estimate.score;
  const level = scoreLevel(score);
  return (
    <View style={[cardStyle, { marginTop: 14, padding: 18 }]}>
      <View
        accessible
        accessibilityLiveRegion="polite"
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <View>
          <Txt size={14} color={C.muted}>
            Estimated score
          </Txt>
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: 4 }}>
            <Txt size={46} weight={600} leading={1.15} tracking={-0.05} maxFontSizeMultiplier={1.4}>
              {score}
            </Txt>
            <Txt color={C.muted}>/ 100</Txt>
          </View>
        </View>
        <View
          style={{
            minHeight: 38,
            paddingHorizontal: 16,
            borderRadius: 999,
            backgroundColor: level.color,
            justifyContent: "center",
            marginBottom: 6,
          }}
        >
          <Txt weight={700} color={level.on}>
            {level.word}
          </Txt>
        </View>
      </View>
      <View style={{ gap: 6, marginTop: 10 }}>
        {estimateReasons(estimate).map((reason) => (
          <Txt key={reason} size={15}>
            {reason}
          </Txt>
        ))}
      </View>
      <Note style={{ marginTop: 12 }}>
        This is an estimate from the ingredients only. We guess the type of food, and the sugar and
        salt from their place in the list. Scan the barcode for a fuller score.
      </Note>
    </View>
  );
}
