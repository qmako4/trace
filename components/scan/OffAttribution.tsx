// ODbL attribution for Open Food Facts data, shown wherever a product
// from OFF (or our local copy of it) is displayed.
// Wording follows OFF's guidance: https://world.openfoodfacts.org/data

import { Linking, Pressable, View } from "react-native";
import { AppText } from "@/components/ui/Text";

const ODBL_URL = "https://opendatacommons.org/licenses/odbl/1.0/";

export function offProductUrl(barcode: string | undefined): string {
  return barcode
    ? `https://world.openfoodfacts.org/product/${barcode}`
    : "https://world.openfoodfacts.org";
}

export function OffAttribution({ barcode }: { barcode: string | undefined }) {
  return (
    <View className="px-5 pt-6">
      <AppText className="text-caption text-text-2">
        Product data from{" "}
        <AppText
          className="text-caption text-action"
          onPress={() => Linking.openURL(offProductUrl(barcode))}
        >
          Open Food Facts
        </AppText>
        , available under the{" "}
        <AppText className="text-caption text-action" onPress={() => Linking.openURL(ODBL_URL)}>
          Open Database License
        </AppText>
        . Product images: CC BY-SA.
      </AppText>
      <Pressable onPress={() => Linking.openURL(offProductUrl(barcode))} className="pt-2">
        <AppText className="text-caption text-action">Wrong or missing info? Edit it on Open Food Facts</AppText>
      </Pressable>
    </View>
  );
}
