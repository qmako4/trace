// Fresh food near you: a map with pins and one place at a time in the
// panel below it.

import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Image, Linking, View } from "react-native";
import { useRouter } from "expo-router";
import MapView, { Marker } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AreaPill, AreaSheet } from "@/components/ui/AreaPicker";
import { Icon } from "@/components/ui/Icon";
import { Heading, Note, PillButton, Txt } from "@/components/ui/kit";
import { useTabBarSpace } from "@/components/ui/TabBar";
import { C } from "@/components/ui/theme";
import { useProducersNearby } from "@/hooks/useProducers";
import { aboutMiles, OGL_CREDIT } from "@/services/rawMilk";
import { useLocation } from "@/store/location";
import { PRODUCER_TYPE_LABEL, type ProducerNearbyRow } from "@/types";

const RADIUS_KM = 80;
const UK = { latitude: 53.6, longitude: -2.6, latitudeDelta: 9, longitudeDelta: 9 };

export default function MapTab() {
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const lat = useLocation((s) => s.lat);
  const lng = useLocation((s) => s.lng);
  const places = useProducersNearby(RADIUS_KM);
  const list = useMemo(() => places.data ?? [], [places.data]);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [choosing, setChoosing] = useState(false);
  const map = useRef<MapView>(null);
  const place = list.find((p) => p.id === pickedId) ?? list[0] ?? null;
  const hasArea = lat !== null && lng !== null;

  // initialRegion only applies once, so move the map when the area changes.
  useEffect(() => {
    if (lat === null || lng === null) return;
    map.current?.animateToRegion(
      { latitude: lat, longitude: lng, latitudeDelta: 0.3, longitudeDelta: 0.3 },
      500,
    );
  }, [lat, lng]);

  return (
    <View style={{ flex: 1, backgroundColor: "#f1f2ee" }}>
      <MapView
        ref={map}
        style={{ flex: 1, marginBottom: -30 }}
        mapPadding={{ top: insets.top + 60, right: 0, bottom: 34, left: 0 }}
        initialRegion={
          hasArea
            ? { latitude: lat, longitude: lng, latitudeDelta: 0.3, longitudeDelta: 0.3 }
            : UK
        }
        showsCompass={false}
      >
        {list.map((p) => {
          const on = p.id === place?.id;
          return (
            <Marker
              // The look of a marker is fixed once drawn, so redraw on change.
              key={`${p.id}-${on ? "on" : "off"}`}
              coordinate={{ latitude: p.lat, longitude: p.lng }}
              onPress={() => setPickedId(p.id)}
              zIndex={on ? 2 : 1}
              tracksViewChanges={false}
              accessibilityLabel={`${p.name}, ${PRODUCER_TYPE_LABEL[p.producer_type]}`}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  borderWidth: 3,
                  borderColor: C.white,
                  backgroundColor: on ? C.text : C.accent,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="map" size={20} color={on ? C.white : C.accentText} strokeWidth={1.9} />
              </View>
            </Marker>
          );
        })}
      </MapView>

      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          top: insets.top + 8,
          left: 24,
          right: 24,
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <View
          style={{
            minHeight: 48,
            paddingHorizontal: 18,
            borderRadius: 999,
            backgroundColor: C.white,
            justifyContent: "center",
          }}
        >
          <Heading size={17}>Fresh food near you</Heading>
        </View>
        <AreaPill onPress={() => setChoosing(true)} />
      </View>

      <View
        style={{
          backgroundColor: C.white,
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          paddingTop: 20,
          paddingHorizontal: 24,
          paddingBottom: bottom + 18,
        }}
      >
        {!hasArea ? (
          <View style={{ gap: 14 }}>
            <Txt>Choose your area to see farm shops, markets and dairies around you.</Txt>
            <PillButton label="Choose your area" onPress={() => setChoosing(true)} />
          </View>
        ) : place ? (
          <PlaceDetails place={place} count={list.length} />
        ) : places.isLoading ? (
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <ActivityIndicator color={C.text} />
            <Txt color={C.muted}>Looking for places…</Txt>
          </View>
        ) : (
          <View style={{ gap: 14 }}>
            <Txt>
              {places.isError
                ? "We couldn’t load places. Check your connection."
                : "We didn’t find any places near here."}
            </Txt>
            <PillButton label="Try again" onPress={() => void places.refetch()} />
          </View>
        )}
      </View>

      <AreaSheet visible={choosing} onClose={() => setChoosing(false)} />
    </View>
  );
}

function sourceNote(place: ProducerNearbyRow): string | null {
  if (place.id.startsWith("osm-")) return "Place data © OpenStreetMap contributors.";
  if (place.id.startsWith("fsa-")) return `Food Standards Agency list. ${OGL_CREDIT}`;
  return null;
}

function PlaceDetails({ place, count }: { place: ProducerNearbyRow; count: number }) {
  const router = useRouter();
  const photo = place.photo_urls?.[0];
  const listed = !place.id.startsWith("osm-") && !place.id.startsWith("fsa-");
  const note = sourceNote(place);
  const address = [place.address, place.postcode].filter(Boolean).join(", ");
  return (
    <View>
      {photo ? (
        <Image
          source={{ uri: photo }}
          style={{ width: "100%", height: 150, borderRadius: 20, marginBottom: 14 }}
          resizeMode="cover"
        />
      ) : null}
      <View accessibilityLiveRegion="polite">
        <Heading size={20}>{place.name}</Heading>
        <Txt size={15} color={C.muted}>
          {PRODUCER_TYPE_LABEL[place.producer_type]} · {aboutMiles(place.distance_km * 0.621371)}{" "}
          away
        </Txt>
        {address ? (
          <Txt size={14} color={C.muted} numberOfLines={2}>
            {address}
          </Txt>
        ) : null}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
        <PillButton
          label="Directions"
          onPress={() =>
            void Linking.openURL(`https://maps.apple.com/?daddr=${place.lat},${place.lng}`)
          }
        />
        {listed ? (
          <PillButton
            label="See details"
            bg={C.fill}
            color={C.text}
            onPress={() => router.push({ pathname: "/producer/[id]", params: { id: place.id } })}
          />
        ) : null}
      </View>
      <Note style={{ marginTop: 10 }}>
        Showing {count === 1 ? "1 place" : `${count} places`} within 50 miles. Check before you travel.
        {note ? ` ${note}` : ""}
      </Note>
    </View>
  );
}
