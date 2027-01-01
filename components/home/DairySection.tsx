import { useMemo, useState } from "react";
import { View } from "react-native";
import { DirectionsButtons } from "@/components/map/DirectionsButtons";
import { FarmHours } from "@/components/map/FarmHours";
import { AreaPill, AreaSheet, LOCATION_PROBLEM } from "@/components/ui/AreaPicker";
import { Icon } from "@/components/ui/Icon";
import { cardStyle, Heading, Note, PillButton, Press, Txt } from "@/components/ui/kit";
import { C, GUTTER } from "@/components/ui/theme";
import { useLocateMe } from "@/hooks/useLocateMe";
import {
  aboutMiles,
  farmsByDistance,
  longDate,
  milesBetween,
  OGL_CREDIT,
  RAW_MILK_LIST_DATE,
  type RawMilkFarm,
} from "@/services/rawMilk";
import { useLocation } from "@/store/location";
import { RawMilkMap, type MapFocus } from "./RawMilkMap";

export function DairySection({ scrollToTop }: { scrollToTop: () => void }) {
  const lat = useLocation((s) => s.lat);
  const lng = useLocation((s) => s.lng);
  const { locating, locate } = useLocateMe();
  const [focus, setFocus] = useState<MapFocus>({ to: "uk" });
  const [pick, setPick] = useState<{ farm: RawMilkFarm; area: string } | null>(null);
  const [sheet, setSheet] = useState<{ open: boolean; note: string | null }>({
    open: false,
    note: null,
  });

  const you = useMemo(() => (lat !== null && lng !== null ? { lat, lng } : null), [lat, lng]);
  const closest = useMemo(() => (you ? farmsByDistance(you.lat, you.lng).slice(0, 5) : []), [you]);
  // A farm picked for one area stops counting once the area changes.
  const area = `${lat},${lng}`;
  const picked = pick?.area === area ? pick.farm : null;
  const setPicked = (f: RawMilkFarm | null) => setPick(f ? { farm: f, area } : null);
  const farm = picked ?? closest[0]?.farm ?? null;

  async function showNearMe() {
    // An area picked by hand is good enough. Otherwise ask for location.
    if (!you) {
      const result = await locate();
      if (result !== "ready") {
        setSheet({ open: true, note: LOCATION_PROBLEM[result] });
        return;
      }
    }
    setPicked(null);
    setFocus({ to: "near" });
  }

  return (
    <View style={{ paddingHorizontal: GUTTER }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <View style={{ flex: 1 }}>
          <Heading size={20}>Raw milk near you</Heading>
        </View>
        <AreaPill onPress={() => setSheet({ open: true, note: null })} />
      </View>

      <View style={[cardStyle, { marginTop: 12, overflow: "hidden" }]}>
        <RawMilkMap
          focus={focus}
          you={you}
          selected={farm}
          onSelect={setPicked}
          onAll={() => setFocus({ to: "uk" })}
          onNear={showNearMe}
        />
        <View style={{ paddingVertical: 16, paddingHorizontal: 18 }}>
          {farm ? (
            <FarmDetails farm={farm} you={you} />
          ) : (
            <Txt size={15} color={C.muted}>
              {locating
                ? "Finding you…"
                : "Tap a milk bottle to see the farm. A number means several farms close together."}
            </Txt>
          )}
        </View>
      </View>

      <View style={{ marginTop: 26 }}>
        <Heading>Closest places</Heading>
      </View>
      {you ? (
        closest.map(({ farm: f, miles }, i) => {
          const on = f.id === farm?.id;
          return (
            <Press
              key={f.id}
              onPress={() => {
                setPicked(f);
                setFocus({ to: "farm", farm: f });
                scrollToTop();
              }}
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${i + 1}. ${f.name}, ${aboutMiles(miles)}, ${f.animals}. Show on map`}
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
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: on ? C.text : C.fill,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Txt
                  size={15}
                  weight={600}
                  color={on ? C.white : C.text}
                  maxFontSizeMultiplier={1.4}
                >
                  {i + 1}
                </Txt>
              </View>
              <View style={{ flex: 1 }}>
                <Txt weight={600} leading={1.3}>
                  {f.name}
                </Txt>
                <Txt size={14} color={C.muted}>
                  {aboutMiles(miles)} · {f.animals}
                </Txt>
              </View>
              <Icon name="map" size={22} color={C.text} />
            </Press>
          );
        })
      ) : (
        <View style={{ gap: 14, marginTop: 6 }}>
          <Txt size={15} color={C.muted}>
            Choose your area to see the five closest farms.
          </Txt>
          <PillButton
            label="Choose your area"
            onPress={() => setSheet({ open: true, note: null })}
          />
        </View>
      )}

      <View style={{ marginTop: 20, borderRadius: 22, backgroundColor: C.fill, padding: 18 }}>
        <Txt weight={600}>Before you buy</Txt>
        <Txt size={15} leading={1.5} style={{ marginTop: 6 }}>
          Raw milk isn’t heat-treated and may contain harmful bacteria. The Food Standards Agency
          says these people should not drink it: anyone aged 65 or over, pregnant women, infants,
          small children and people with a weaker immune system.
        </Txt>
      </View>
      <Note style={{ marginTop: 14 }}>
        Check with the farm before you travel. Distances are straight lines and pins mark the
        postcode, not the gate. Farm list: Food Standards Agency, {longDate(RAW_MILK_LIST_DATE)}.{" "}
        {OGL_CREDIT}
      </Note>

      <AreaSheet
        visible={sheet.open}
        note={sheet.note}
        onClose={() => setSheet({ open: false, note: null })}
        onChosen={() => {
          setPicked(null);
          setFocus({ to: "near" });
        }}
      />
    </View>
  );
}

function FarmDetails({
  farm,
  you,
}: {
  farm: RawMilkFarm;
  you: { lat: number; lng: number } | null;
}) {
  const hygiene = farm.hygiene
    ? `${farm.hygiene}${farm.visited ? `, visited ${longDate(farm.visited)}` : ""}`
    : "No result in the FSA list";
  return (
    <View accessibilityLiveRegion="polite">
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
        <Txt size={18} weight={600} leading={1.25} tracking={-0.02} style={{ flex: 1 }}>
          {farm.name}
        </Txt>
        <Txt size={15} weight={600}>
          {farm.animals}
        </Txt>
      </View>
      <Txt size={14} color={C.muted} style={{ marginTop: 3 }}>
        {farm.address}, {farm.postcode}
      </Txt>
      <Txt size={14} style={{ marginTop: 8 }}>
        {you
          ? `${aboutMiles(milesBetween(you.lat, you.lng, farm.lat, farm.lng))} away`
          : "Choose your area to see how far it is"}
      </Txt>
      <Txt size={14}>FSA hygiene check: {hygiene}</Txt>
      <FarmHours farmId={farm.id} />
      <DirectionsButtons to={`${farm.address}, ${farm.postcode}`} />
    </View>
  );
}
