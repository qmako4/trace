// Products kept with the heart, plus any saved producers. Opened from
// Profile.

import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ProductRow } from "@/components/food/ProductRow";
import { Heading, PillButton, Press, RoundButton, Title, Txt } from "@/components/ui/kit";
import { useTabBarSpace } from "@/components/ui/TabBar";
import { C, GUTTER } from "@/components/ui/theme";
import { useSavedProducersList } from "@/hooks/useProducers";
import { useIsGuest } from "@/hooks/useRequireAccount";
import { useSavedProducts } from "@/hooks/useSavedProducts";
import { useAccountGate } from "@/store/accountGate";
import { PRODUCER_TYPE_LABEL } from "@/types";

export default function Saved() {
  const router = useRouter();
  const bottom = useTabBarSpace();
  const isGuest = useIsGuest();
  const openAccount = useAccountGate((s) => s.open);
  const { saved } = useSavedProducts();
  const producers = useSavedProducersList().data ?? [];

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: 8,
          paddingHorizontal: GUTTER,
          paddingBottom: bottom + 28,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <RoundButton
            icon="chevron-left"
            label="Back to Profile"
            onPress={() => router.navigate("/(tabs)/profile")}
          />
          <Title>Saved</Title>
        </View>

        {saved.map((p) => (
          <ProductRow
            key={p.barcode}
            {...p}
            onPress={() =>
              router.push({ pathname: "/scan-result", params: { barcode: p.barcode } })
            }
          />
        ))}

        {saved.length === 0 ? (
          <View style={{ gap: 16, marginTop: 14 }}>
            <Txt size={15} leading={1.5} color={C.muted}>
              {isGuest
                ? "Saving products needs a free account. Scanning works without one."
                : "Nothing saved yet. Tap the heart on any product to keep it here."}
            </Txt>
            {isGuest ? (
              <PillButton
                label="Create free account"
                onPress={() => openAccount("to save products")}
              />
            ) : null}
          </View>
        ) : null}

        {producers.length > 0 ? (
          <View style={{ marginTop: 26 }}>
            <Heading>Places</Heading>
            {producers.map((p) => (
              <Press
                key={p.id}
                onPress={() => router.push({ pathname: "/producer/[id]", params: { id: p.id } })}
                style={{
                  minHeight: 56,
                  paddingVertical: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: C.line,
                }}
              >
                <Txt weight={600}>{p.name}</Txt>
                <Txt size={14} color={C.muted}>
                  {[PRODUCER_TYPE_LABEL[p.producer_type], p.postcode].filter(Boolean).join(" · ")}
                </Txt>
              </Press>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
