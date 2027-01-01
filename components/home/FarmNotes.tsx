import { View } from "react-native";
import { Note, Txt } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";
import { longDate, OGL_CREDIT, RAW_MILK_LIST_DATE } from "@/services/rawMilk";

export function FarmNotes() {
  return (
    <>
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
        postcode, not the gate. Raw milk can’t be sold in Scotland. Farm list: Food Standards
        Agency, {longDate(RAW_MILK_LIST_DATE)}. {OGL_CREDIT}
      </Note>
    </>
  );
}
