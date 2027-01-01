// Opens directions in the map app the person prefers.

import { Linking, View } from "react-native";
import { PillButton, Txt } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";

// An address, or "lat,lng". Google's link opens its app if it's installed,
// and the website if not.
export function DirectionsButtons({ to }: { to: string }) {
  const place = encodeURIComponent(to);
  return (
    <View style={{ gap: 8 }}>
      <Txt size={15} weight={600}>
        Get directions
      </Txt>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <PillButton
          label="Apple Maps"
          height={50}
          style={{ flex: 1, paddingHorizontal: 10 }}
          onPress={() => void Linking.openURL(`https://maps.apple.com/?daddr=${place}`)}
        />
        <PillButton
          label="Google Maps"
          height={50}
          style={{ flex: 1, paddingHorizontal: 10 }}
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
