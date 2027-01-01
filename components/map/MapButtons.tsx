// The large map controls: zoom in, zoom out and farms near me.

import { ActivityIndicator, View } from "react-native";
import { RoundButton } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";

const SIZE = 52;

interface MapButtonsProps {
  bottom: number;
  locating: boolean;
  onZoom: (factor: number) => void;
  onNear: () => void;
}

export function MapButtons({ bottom, locating, onZoom, onNear }: MapButtonsProps) {
  return (
    <View style={{ position: "absolute", right: 16, bottom, gap: 10 }}>
      <View style={{ borderRadius: SIZE / 2, backgroundColor: C.white }}>
        <RoundButton
          icon="plus"
          label="Zoom in"
          size={SIZE}
          bg={C.white}
          onPress={() => onZoom(0.4)}
        />
        <View style={{ height: 1, marginHorizontal: 12, backgroundColor: C.line }} />
        <RoundButton
          icon="minus"
          label="Zoom out"
          size={SIZE}
          bg={C.white}
          onPress={() => onZoom(2.5)}
        />
      </View>
      {locating ? (
        <View
          accessibilityLabel="Finding you"
          style={{
            width: SIZE,
            height: SIZE,
            borderRadius: SIZE / 2,
            backgroundColor: C.text,
            justifyContent: "center",
          }}
        >
          <ActivityIndicator color={C.white} />
        </View>
      ) : (
        <RoundButton
          icon="locate"
          label="Farms near me"
          size={SIZE}
          bg={C.text}
          color={C.white}
          onPress={onNear}
        />
      )}
    </View>
  );
}
