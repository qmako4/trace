// Opening times for a raw milk farm, with a link to where they came from.

import { Linking, View } from "react-native";
import { Press, Txt } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";
import { farmHours, longDate } from "@/services/rawMilk";

export function FarmHours({ farmId }: { farmId: string }) {
  const hours = farmHours(farmId);
  return (
    <View style={{ marginTop: 12 }}>
      <Txt size={15} weight={600}>
        Opening times{hours ? ` · ${hours.what}` : ""}
      </Txt>
      {hours ? (
        <>
          {hours.lines.map((line) => (
            <Txt key={line} size={14}>
              {line}
            </Txt>
          ))}
          <Press
            accessibilityRole="link"
            onPress={() => void Linking.openURL(hours.source)}
            hitSlop={8}
            style={{ alignSelf: "flex-start", paddingVertical: 4 }}
          >
            <Txt size={13} color={C.muted} style={{ textDecorationLine: "underline" }}>
              From {new URL(hours.source).hostname.replace(/^www\./, "")}, checked{" "}
              {longDate(hours.checked)}
            </Txt>
          </Press>
        </>
      ) : (
        <Txt size={14} color={C.muted}>
          Times not listed. Contact the farm before you go.
        </Txt>
      )}
    </View>
  );
}
