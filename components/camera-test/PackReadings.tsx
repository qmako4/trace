import { View } from "react-native";
import { Heading, Note, Txt, cardStyle } from "@/components/ui/kit";
import { ingredientNames, READERS, type PackResult } from "@/services/cameraTest";

function Result({ title, text }: { title: string; text: string }) {
  const names = ingredientNames(text);
  return (
    <View style={[cardStyle, { padding: 16, gap: 4 }]}>
      <Txt weight={600}>{title}</Txt>
      <Note>{names.length === 1 ? "1 name found" : `${names.length} names found`}</Note>
      <Txt size={14}>{names.join(", ") || "No ingredients read"}</Txt>
    </View>
  );
}

export function PackReadings({ pack, number }: { pack: PackResult; number: number }) {
  const live = pack.liveMs === null ? "didn’t settle" : `${(pack.liveMs / 1000).toFixed(1)} s`;
  return (
    <View style={{ gap: 10 }}>
      <Heading>{`Pack ${number}: ${pack.kind}`}</Heading>
      <Result title={`Live: ${live}`} text={pack.liveText} />
      {pack.readings.map((r) => (
        <Result key={r.reader} title={`${READERS[r.reader]}: ${r.error ?? `${r.ms} ms`}`} text={r.text} />
      ))}
    </View>
  );
}
