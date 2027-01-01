// Opens directions in the map app the person prefers.

import { Linking, View } from "react-native";
import { PillButton, Txt } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";

// An address, or "lat,lng". Google's link opens its app if it's installed,
// and the website if not.
export function DirectionsButtons({ to }: { to: string }) {
  const place = encodeURIComponent(to);
  return (
    <View style={{ marginTop: 14, gap: 8 }}>
      <Txt size={15} weight={600}>
        Get directions
      </Txt>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        <PillButton
          label="Apple Maps"
          onPress={() => void Linking.openURL(`https://maps.apple.com/?daddr=${place}`)}
        />
        <PillButton
          label="Google Maps"
          bg={C.fill}
          color={C.text}
          onPress={() =>
            void Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${place}`)
          }
        />
      </View>
    </View>
  );
}
