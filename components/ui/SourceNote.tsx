// "Source: …" line with a tappable link, plus the standard notice that
// Trace gives general information and not medical advice. Every health
// or safety statement in the app sits above one of these.

import { Linking, Pressable, View } from "react-native";
import { AppText } from "./Text";

export interface Source {
  label: string;
  url: string;
}

export function SourceNote({ sources }: { sources: Source[] }) {
  return (
    <View className="px-5" style={{ paddingTop: 12, gap: 4 }}>
      <View className="flex-row flex-wrap items-center" style={{ gap: 4 }}>
        <AppText className="text-footnote text-text-3">
          {sources.length > 1 ? "Sources:" : "Source:"}
        </AppText>
        {sources.map((s, i) => (
          <Pressable key={s.url} onPress={() => Linking.openURL(s.url)} accessibilityRole="link">
            <AppText className="text-footnote text-action">
              {s.label}
              {i < sources.length - 1 ? "," : ""}
            </AppText>
          </Pressable>
        ))}
      </View>
      <AppText className="text-footnote text-text-3">
        General information, not medical advice. Speak to a health professional about your own
        situation.
      </AppText>
    </View>
  );
}

export const SOURCES = {
  nhsSun: {
    label: "NHS: Sunscreen and sun safety",
    url: "https://www.nhs.uk/live-well/seasonal-health/sunscreen-and-sun-safety/",
  },
  epaUvIndex: {
    label: "US EPA: UV Index scale",
    url: "https://www.epa.gov/sunsafety/uv-index-scale-0",
  },
  govAirHealth: {
    label: "GOV.UK: Health effects of air pollution",
    url: "https://www.gov.uk/government/publications/health-effects-of-air-pollution",
  },
  govAirCheck: {
    label: "GOV.UK: Check air quality",
    url: "https://check-air-quality.service.gov.uk/",
  },
  dwi: {
    label: "Drinking Water Inspectorate",
    url: "https://www.dwi.gov.uk/",
  },
} satisfies Record<string, Source>;
