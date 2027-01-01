// The farms in the pull-up panel, closest first once an area is known.

import { FlatList, View } from "react-native";
import { Heading, PillButton, Txt } from "@/components/ui/kit";
import { SearchField } from "@/components/ui/SearchField";
import { C, GUTTER } from "@/components/ui/theme";
import { RAW_MILK_FARMS, type FarmNearby, type RawMilkFarm } from "@/services/rawMilk";
import { FarmNotes } from "./FarmNotes";
import { FarmRow } from "./FarmRow";

interface FarmListHeaderProps {
  place: string | null;
  found: number;
  query: string;
  onQuery: (query: string) => void;
  onFocus: () => void;
}

export function FarmListHeader({ place, found, query, onQuery, onFocus }: FarmListHeaderProps) {
  return (
    <View style={{ paddingHorizontal: GUTTER, paddingBottom: 12, gap: 10 }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Heading size={19}>{place ? `Farms near ${place}` : "Raw milk farms"}</Heading>
        </View>
        <Txt size={14} color={C.muted}>
          {query.trim() ? `${found} found` : `${RAW_MILK_FARMS.length} in the UK`}
        </Txt>
      </View>
      <SearchField
        value={query}
        onChange={onQuery}
        onFocus={onFocus}
        placeholder="Farm, town or postcode"
      />
    </View>
  );
}

interface FarmListProps {
  rows: FarmNearby[];
  query: string;
  bottom: number;
  askForArea: boolean;
  locating: boolean;
  onNear: () => void;
  onOpen: (farm: RawMilkFarm) => void;
}

export function FarmList({
  rows,
  query,
  bottom,
  askForArea,
  locating,
  onNear,
  onOpen,
}: FarmListProps) {
  return (
    <FlatList
      data={rows}
      keyExtractor={(r) => r.farm.id}
      renderItem={({ item }) => (
        <FarmRow farm={item.farm} miles={item.miles} onPress={() => onOpen(item.farm)} />
      )}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={{ paddingBottom: bottom }}
      ListHeaderComponent={
        askForArea ? (
          <View style={{ paddingHorizontal: GUTTER, paddingVertical: 8 }}>
            <PillButton
              full
              height={50}
              label={locating ? "Finding you…" : "Find farms near me"}
              disabled={locating}
              onPress={onNear}
            />
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        <Txt color={C.muted} style={{ paddingHorizontal: GUTTER, paddingVertical: 20 }}>
          No farm on the register matches “{query.trim()}”.
        </Txt>
      }
      ListFooterComponent={
        <View style={{ paddingHorizontal: GUTTER }}>
          <FarmNotes />
        </View>
      }
    />
  );
}
