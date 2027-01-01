// Raw milk: a full-height map with a pull-up list of farms.

import { useEffect, useMemo, useState } from "react";
import { Keyboard, ScrollView, View } from "react-native";
import * as Location from "expo-location";
import { AreaPill, AreaSheet, LOCATION_PROBLEM } from "@/components/ui/AreaPicker";
import { useTabBarSpace } from "@/components/ui/TabBar";
import { C, GUTTER } from "@/components/ui/theme";
import { useLocateMe } from "@/hooks/useLocateMe";
import { findFarms, type RawMilkFarm } from "@/services/rawMilk";
import { useLocation } from "@/store/location";
import { FarmDetails, FarmHeader } from "./FarmDetails";
import { FarmNotes } from "./FarmNotes";
import { FarmList, FarmListHeader } from "./FarmList";
import { FarmSheet, sheetHeight, type SheetStop } from "./FarmSheet";
import { RawMilkMap, type MapFocus } from "./RawMilkMap";

const LOW = 130; // handle, heading and search box
const CORNER = 28; // the map runs on behind the sheet's rounded corners

export function DairySection() {
  const lat = useLocation((s) => s.lat);
  const lng = useLocation((s) => s.lng);
  const city = useLocation((s) => s.city);
  const you = useMemo(() => (lat !== null && lng !== null ? { lat, lng } : null), [lat, lng]);
  const { locating, locate } = useLocateMe();
  const bottom = useTabBarSpace();
  const [space, setSpace] = useState(0);
  const [stop, setStop] = useState<SheetStop>("low");
  const [focus, setFocus] = useState<MapFocus>({ to: you ? "near" : "uk" });
  const [farm, setFarm] = useState<RawMilkFarm | null>(null);
  const [query, setQuery] = useState("");
  const [picker, setPicker] = useState<{ open: boolean; note: string | null }>({
    open: false,
    note: null,
  });
  const rows = useMemo(() => findFarms(query, you), [query, you]);

  // Start near the person if they've already let Trace see their location.
  useEffect(() => {
    if (useLocation.getState().lat !== null) return;
    let gone = false;
    void (async () => {
      const allowed = await Location.getForegroundPermissionsAsync().catch(() => null);
      if (gone || !allowed?.granted) return;
      if ((await locate()) === "ready" && !gone) setFocus({ to: "near" });
    })();
    return () => {
      gone = true;
    };
  }, [locate]);

  const lowHeight = LOW + bottom;
  const mapHeight = space - lowHeight + CORNER;
  // How much of the map the sheet hides, so a chosen farm stays in view.
  const cover = (s: SheetStop) => sheetHeight(s, space, lowHeight) - lowHeight + CORNER;

  function open(next: RawMilkFarm, closer: boolean) {
    Keyboard.dismiss();
    setFarm(next);
    setStop("half");
    setFocus({ to: "farm", farm: next, cover: cover("half"), closer });
  }

  function showAll() {
    setFarm(null);
    setStop("low");
  }

  async function showNearMe() {
    const result = await locate();
    if (result !== "ready") {
      setPicker({ open: true, note: LOCATION_PROBLEM[result] });
      return;
    }
    showAll();
    setFocus({ to: "near" });
  }

  return (
    <View
      style={{ flex: 1, backgroundColor: C.mist, overflow: "hidden" }}
      onLayout={(e) => setSpace(e.nativeEvent.layout.height)}
    >
      {space > 0 ? (
        <>
          <RawMilkMap
            height={mapHeight}
            inset={CORNER}
            focus={focus}
            you={you}
            selected={farm}
            locating={locating}
            onSelect={open}
            onAll={() => {
              showAll();
              setFocus({ to: "uk" });
            }}
            onNear={showNearMe}
            area={<AreaPill bg={C.white} onPress={() => setPicker({ open: true, note: null })} />}
          />
          <FarmSheet
            space={space}
            lowHeight={lowHeight}
            stop={stop}
            onStop={(s) => {
              if (s !== "full") Keyboard.dismiss();
              setStop(s);
            }}
            header={
              farm ? (
                <FarmHeader farm={farm} you={you} onBack={showAll} />
              ) : (
                <FarmListHeader
                  // The store calls an unnamed place "Near me".
                  place={you ? (city && city !== "Near me" ? city : "you") : null}
                  found={rows.length}
                  query={query}
                  onQuery={setQuery}
                  onFocus={() => setStop("full")}
                />
              )
            }
          >
            {(hidden) =>
              farm ? (
                <ScrollView
                  key={farm.id}
                  contentContainerStyle={{
                    paddingHorizontal: GUTTER,
                    paddingBottom: hidden + bottom + 24,
                  }}
                >
                  <FarmDetails farm={farm} />
                  <FarmNotes />
                </ScrollView>
              ) : (
                <FarmList
                  rows={rows}
                  query={query}
                  bottom={hidden + bottom + 24}
                  askForArea={!you}
                  locating={locating}
                  onNear={showNearMe}
                  onOpen={(next) => open(next, true)}
                />
              )
            }
          </FarmSheet>
        </>
      ) : null}

      <AreaSheet
        visible={picker.open}
        note={picker.note}
        onClose={() => setPicker({ open: false, note: null })}
        onChosen={() => {
          showAll();
          setFocus({ to: "near" });
        }}
      />
    </View>
  );
}
