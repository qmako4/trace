// Map of every farm on the FSA raw milk list. Pinch, drag or use the
// buttons to move around. Uses Apple Maps on iPhone, so it needs no key and
// works in Expo Go.

import { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { MilkBottle } from "@/components/map/MilkBottle";
import { Chip, RoundButton, Txt } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";
import {
  groupFarms,
  regionAround,
  spreadSamePlace,
  zoomStep,
  type FarmGroup,
  type MapRegion,
} from "@/services/mapGroups";
import { farmsByDistance, RAW_MILK_FARMS, type RawMilkFarm } from "@/services/rawMilk";

const HEIGHT = 420;
const DESIGN_WIDTH = 342;
const FARMS = spreadSamePlace(RAW_MILK_FARMS);
const ALL_UK: MapRegion = {
  latitude: 52.7,
  longitude: -2.55,
  latitudeDelta: 6.4,
  longitudeDelta: 10.4,
};
const WIDE = 7; // degrees across, from which the map counts as showing the UK
const MAX_DELTA = 30;
const MIN_DELTA = 0.004;

interface Place {
  lat: number;
  lng: number;
}

// Where the map should go. A new object moves the map, even to the same place.
export type MapFocus = { to: "uk" } | { to: "near" } | { to: "farm"; farm: RawMilkFarm };

interface RawMilkMapProps {
  focus: MapFocus;
  you: Place | null;
  selected: RawMilkFarm | null;
  onSelect: (farm: RawMilkFarm) => void;
  onAll: () => void;
  onNear: () => void;
}

function regionFor(focus: MapFocus, you: Place | null): MapRegion {
  if (focus.to === "farm") return regionAround([focus.farm], 0.12);
  if (focus.to === "near" && you) {
    const closest = farmsByDistance(you.lat, you.lng).slice(0, 5);
    // Mirror each farm around you, which keeps you in the middle.
    const around = closest.flatMap(({ farm: f }) => [
      f,
      { lat: 2 * you.lat - f.lat, lng: 2 * you.lng - f.lng },
    ]);
    return regionAround([you, ...around], 0.12);
  }
  return ALL_UK;
}

export function RawMilkMap({ focus, you, selected, onSelect, onAll, onNear }: RawMilkMapProps) {
  const map = useRef<MapView>(null);
  const [width, setWidth] = useState(DESIGN_WIDTH);
  const [region, setRegion] = useState<MapRegion>(() => regionFor(focus, you));
  const [start] = useState(region);
  const target = useRef(region); // where the map is heading, for quick repeat taps

  const zoom = zoomStep(region, width);
  const groups = useMemo(() => groupFarms(FARMS, zoom), [zoom]);
  const wide = region.longitudeDelta > WIDE;
  const nearYou =
    !wide &&
    you !== null &&
    Math.abs(you.lat - region.latitude) < region.latitudeDelta / 4 &&
    Math.abs(you.lng - region.longitude) < region.longitudeDelta / 4;

  function go(next: MapRegion) {
    target.current = next;
    map.current?.animateToRegion(next, 400);
  }

  useEffect(() => {
    go(regionFor(focus, you));
  }, [focus, you]);

  function zoomBy(factor: number) {
    const { latitude, longitude, latitudeDelta, longitudeDelta } = target.current;
    const f = Math.min(Math.max(factor, MIN_DELTA / longitudeDelta), MAX_DELTA / longitudeDelta);
    go({
      latitude,
      longitude,
      latitudeDelta: latitudeDelta * f,
      longitudeDelta: longitudeDelta * f,
    });
  }

  function onPin(group: FarmGroup) {
    if (group.farms.length > 1) go(regionAround(group.farms));
    else onSelect(group.farms[0]);
  }

  return (
    <View
      style={{ height: HEIGHT, backgroundColor: C.mist, overflow: "hidden" }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <MapView
        ref={map}
        style={{ flex: 1 }}
        initialRegion={start}
        onRegionChangeComplete={(r) => {
          target.current = r;
          setRegion(r);
        }}
        rotateEnabled={false}
        pitchEnabled={false}
        showsCompass={false}
        toolbarEnabled={false}
        accessibilityLabel={`Map of ${FARMS.length} farms in the UK registered to sell raw milk. The closest ones are listed below.`}
      >
        {groups.map((g) => {
          const on = g.farms.some((f) => f.id === selected?.id);
          const count = g.farms.length;
          return (
            <Marker
              // The look of a marker is fixed once drawn, so redraw on change.
              key={`${g.key}-${on ? "on" : "off"}`}
              coordinate={{ latitude: g.lat, longitude: g.lng }}
              anchor={{ x: 0.5, y: 0.5 }}
              onPress={() => onPin(g)}
              zIndex={on ? 2 : 1}
              tracksViewChanges={false}
              accessibilityLabel={
                count > 1
                  ? `${count} farms close together. Zoom in`
                  : `${g.farms[0].name}, sells raw milk`
              }
            >
              <MilkBottle selected={on} count={count} />
            </Marker>
          );
        })}
        {you ? (
          <Marker
            key={`you-${you.lat},${you.lng}`}
            coordinate={{ latitude: you.lat, longitude: you.lng }}
            anchor={{ x: 0.5, y: 0.5 }}
            tracksViewChanges={false}
            accessibilityLabel="Your area"
          >
            <YouDot />
          </Marker>
        ) : null}
      </MapView>
      <View style={{ position: "absolute", right: 12, top: 12, gap: 8 }}>
        <Chip label="All UK" on={wide} onPress={onAll} />
        <Chip label="Near me" on={nearYou} onPress={onNear} />
      </View>
      <View style={{ position: "absolute", right: 12, bottom: 12, gap: 8 }}>
        <RoundButton
          icon="plus"
          label="Zoom in"
          size={44}
          bg={C.white}
          onPress={() => zoomBy(0.5)}
        />
        <RoundButton
          icon="minus"
          label="Zoom out"
          size={44}
          bg={C.white}
          onPress={() => zoomBy(2)}
        />
      </View>
      {wide ? (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 12,
            top: 12,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 999,
            backgroundColor: C.white,
          }}
        >
          <Txt size={13} weight={600} maxFontSizeMultiplier={1.5}>
            Not sold in Scotland
          </Txt>
        </View>
      ) : null}
    </View>
  );
}

function YouDot() {
  return (
    <View
      style={{
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 5,
        borderColor: C.text,
        backgroundColor: C.white,
      }}
    />
  );
}
