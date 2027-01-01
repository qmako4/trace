// All scans, with search. Typing a barcode number looks that product up.

import { useState } from "react";
import { FlatList, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ProductRow } from "@/components/food/ProductRow";
import { SearchField } from "@/components/ui/SearchField";
import { PillButton, RoundButton, Title, Txt } from "@/components/ui/kit";
import { C, GUTTER } from "@/components/ui/theme";
import { useScanHistory } from "@/hooks/useScan";
import { recentProducts } from "@/services/foodLog";
import { BARCODE_PATTERN } from "@/services/offRecord";

export default function Scans() {
  const router = useRouter();
  const { rows } = useScanHistory();
  const [query, setQuery] = useState("");
  const all = recentProducts(rows);
  const q = query.trim().toLowerCase();
  const digits = q.replace(/\s/g, "");
  const isBarcode = BARCODE_PATTERN.test(digits);
  const found = all.filter((r) =>
    `${r.product_name ?? ""} ${r.brand ?? ""} ${r.barcode}`
      .toLowerCase()
      .includes(isBarcode ? digits : q),
  );
  const open = (barcode: string) =>
    router.push({ pathname: "/scan-result", params: { barcode } });

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: C.white }}>
      <View style={{ paddingHorizontal: GUTTER, paddingTop: 8, gap: 18 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <RoundButton
            icon="chevron-left"
            label="Back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)/trace"))}
          />
          <Title>All scans</Title>
        </View>
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Name or barcode number"
          onSubmit={() => (isBarcode ? open(digits) : undefined)}
        />
      </View>
      <FlatList
        data={found}
        keyExtractor={(r) => r.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 60 }}
        ListHeaderComponent={
          isBarcode ? (
            <PillButton
              full
              height={52}
              label={`Look up ${digits}`}
              onPress={() => open(digits)}
              style={{ marginVertical: 8 }}
            />
          ) : undefined
        }
        renderItem={({ item }) => (
          <ProductRow
            name={item.product_name ?? "Unnamed product"}
            brand={item.brand}
            imageUrl={item.product_image_url}
            score={item.score}
            partialScore={item.partial_score}
            onPress={() => open(item.barcode)}
          />
        )}
        ListEmptyComponent={
          isBarcode ? undefined : (
            <Txt size={15} color={C.muted} style={{ marginTop: 16 }}>
              {all.length === 0 && !q
                ? "Nothing scanned yet. Scan a packet, or type the number under its barcode here."
                : "No match in your scans. Try another word, or type the number under the barcode."}
            </Txt>
          )
        }
      />
    </SafeAreaView>
  );
}
