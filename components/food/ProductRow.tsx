import { View } from "react-native";
import { Press, ScoreDot, scoreText, Txt } from "@/components/ui/kit";
import { ProductImage } from "@/components/ui/ProductImage";
import { C } from "@/components/ui/theme";

interface ProductRowProps {
  name: string;
  brand: string | null;
  imageUrl: string | null;
  score: number | null;
  partialScore?: number | null;
  onPress: () => void;
}

export function ProductRow({ name, brand, imageUrl, score, partialScore, onPress }: ProductRowProps) {
  return (
    <Press
      onPress={onPress}
      accessibilityLabel={`${name}, ${scoreText(score, partialScore)}`}
      style={{
        minHeight: 56,
        paddingVertical: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        borderBottomWidth: 1,
        borderBottomColor: C.line,
      }}
    >
      <ProductImage uri={imageUrl} width={55} height={64} />
      <View style={{ flex: 1 }}>
        <Txt weight={600} numberOfLines={2}>
          {name}
        </Txt>
        <Txt size={14} color={C.muted} numberOfLines={1}>
          {brand || "No brand listed"}
        </Txt>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
        <ScoreDot score={score} partial={partialScore} />
        <Txt size={15} weight={600} maxFontSizeMultiplier={1.5}>
          {scoreText(score, partialScore)}
        </Txt>
      </View>
    </Press>
  );
}
