// Map of every farm on the FSA raw milk list. Pinch, drag or use the
// buttons to move around. Uses Apple Maps on iPhone, so it needs no key and
// works in Expo Go.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { MapButtons } from "@/components/map/MapButtons";
import { MilkBottle } from "@/components/map/MilkBottle";
import { Chip } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";
import {
  pinSize,
  regionAbove,
  regionAround,
  spreadSamePlace,
  type MapRegion,
} from "@/services/mapRegion";
import { farmsByDistance, RAW_MILK_FARMS, type RawMilkFarm } from "@/services/rawMilk";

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
export type MapFocus =
  { to: "uk" } | { to: "near" } | { to: "farm"; farm: RawMilkFarm; cover: number; closer: boolean };

interface RawMilkMapProps {
  height: number;
  inset: number; // points at the bottom that sit behind the sheet
  focus: MapFocus;
  you: Place | null;
  selected: RawMilkFarm | null;
  locating: boolean;
  area: ReactNode;
  onSelect: (farm: RawMilkFarm, closer: boolean) => void; // closer: zoom in on it
  onAll: () => void;
  onNear: () => void;
}

function areaFor(focus: MapFocus, you: Place | null): MapRegion {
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

export function RawMilkMap({
  height,
  inset,
  focus,
  you,
  selected,
  locating,
  area,
  onSelect,
  onAll,
  onNear,
}: RawMilkMapProps) {
  const map = useRef<MapView>(null);
  const [width, setWidth] = useState(DESIGN_WIDTH);
  const [start] = useState<MapRegion>(() =>
    regionAbove(areaFor(focus, you), DESIGN_WIDTH, height, inset),
  );
  const target = useRef(start); // where the map is heading, for quick repeat taps
  // Only these follow the map, so panning doesn't redraw every pin.
  const [size, setSize] = useState(() => pinSize(start, DESIGN_WIDTH));
  const [wide, setWide] = useState(start.longitudeDelta > WIDE);

  function go(next: MapRegion) {
    target.current = next;
    map.current?.animateToRegion(next, 400);
  }

  useEffect(() => {
    const cover = focus.to === "farm" ? focus.cover : inset;
    if (focus.to === "farm" && !focus.closer) {
      // Tapped on the map: keep the zoom and bring the pin into view.
      const { latitudeDelta, longitudeDelta } = target.current;
      go({
        longitude: focus.farm.lng,
        latitude: focus.farm.lat - (cover / 2 / height) * latitudeDelta,
        latitudeDelta,
        longitudeDelta,
      });
      return;
    }
    go(regionAbove(areaFor(focus, you), width, height, cover));
    // Only a new focus or area moves the map, not a change of size.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  return (
    <View
      style={{ height, backgroundColor: C.mist, overflow: "hidden" }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <MapView
        ref={map}
        style={{ flex: 1 }}
        initialRegion={start}
        onRegionChangeComplete={(r) => {
          target.current = r;
          setSize(pinSize(r, width));
          setWide(r.longitudeDelta > WIDE);
        }}
        rotateEnabled={false}
        pitchEnabled={false}
        showsCompass={false}
        toolbarEnabled={false}
        accessibilityLabel={`Map of ${FARMS.length} farms in the UK registered to sell raw milk. The closest ones are listed below.`}
      >
        {FARMS.map((farm) => {
          const on = farm.id === selected?.id;
          return (
            <Marker
              // The look of a marker is fixed once drawn, so redraw on change.
              key={`${farm.id}-${on ? "on" : size}`}
              coordinate={{ latitude: farm.lat, longitude: farm.lng }}
              anchor={{ x: 0.5, y: 0.5 }}
              onPress={() => onSelect(farm, size === "dot")}
              zIndex={on ? 2 : 1}
              tracksViewChanges={false}
              accessibilityLabel={`${farm.name}, sells raw milk`}
            >
              <MilkBottle selected={on} size={size} />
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
      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          left: 16,
          right: 16,
          top: 14,
          flexDirection: "row",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        {area}
        <Chip label="All UK" on={wide} onPress={onAll} />
      </View>
      <MapButtons bottom={inset + 16} locating={locating} onZoom={zoomBy} onNear={onNear} />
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
