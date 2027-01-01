// Colours and words for how worried safety bodies are about an additive.

import { Linking, View } from "react-native";
import { Press, Txt } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";
import type { Concern, Source } from "@/services/additives";

export const CONCERN: Record<Concern, { word: string; color: string }> = {
  high: { word: "Higher concern", color: "#c84a17" },
  some: { word: "Some concern", color: "#f2b632" },
  low: { word: "Low concern", color: "#27801a" },
  unrated: { word: "Not rated yet", color: "#a6a6ac" },
};

export function Dot({ concern, size = 12 }: { concern: Concern; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: CONCERN[concern].color,
      }}
    />
  );
}

export function SourceLink({ source }: { source: Source }) {
  return (
    <Press
      accessibilityRole="link"
      onPress={() => void Linking.openURL(source.url)}
      style={{ minHeight: 44, justifyContent: "center" }}
    >
      <Txt size={14} weight={600} color={C.text} style={{ textDecorationLine: "underline" }}>
        {source.name}
      </Txt>
    </Press>
  );
}
