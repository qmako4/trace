import { useState } from "react";
import { Linking, View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { cardStyle, Heading, PillButton, Press, Sheet, Txt } from "@/components/ui/kit";
import { C, SCORE_LEVELS, scoreLevel } from "@/components/ui/theme";
import type { TraceScore } from "@/types";

export function ScoreCard({ score }: { score: TraceScore | null }) {
  const [open, setOpen] = useState(false);
  const level = score ? scoreLevel(score.score) : null;

  return (
    <View style={[cardStyle, { marginTop: 14, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 6 }]}>
      {score && level ? (
        <>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <View accessible>
              <Txt size={14} color={C.muted}>
                Ingredient score
              </Txt>
              <View style={{ flexDirection: "row", alignItems: "baseline", gap: 4 }}>
                <Txt
                  size={46}
                  weight={600}
                  leading={1.15}
                  tracking={-0.05}
                  maxFontSizeMultiplier={1.4}
                >
                  {score.score}
                </Txt>
                <Txt color={C.muted}>/ 100</Txt>
              </View>
            </View>
            <View
              style={{
                minHeight: 38,
                paddingHorizontal: 16,
                borderRadius: 999,
                backgroundColor: level.color,
                justifyContent: "center",
                marginBottom: 6,
              }}
            >
              <Txt weight={700} color={level.on}>
                {level.word}
              </Txt>
            </View>
          </View>
          <View
            style={{ flexDirection: "row", gap: 5, marginTop: 14 }}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {SCORE_LEVELS.map((l) => {
              const on = l.word === level.word;
              return (
                <View key={l.word} style={{ flex: 1, gap: 6 }}>
                  <View
                    style={{ height: 10, borderRadius: 6, backgroundColor: on ? l.color : C.line }}
                  />
                  <Txt
                    size={13}
                    weight={on ? 700 : 500}
                    color={on ? C.text : C.muted}
                    maxFontSizeMultiplier={1.4}
                    style={{ textAlign: "center" }}
                  >
                    {l.word}
                  </Txt>
                </View>
              );
            })}
          </View>
        </>
      ) : (
        <View style={{ gap: 4 }}>
          <Txt size={14} color={C.muted}>
            Ingredient score
          </Txt>
          <Txt size={22} weight={600} tracking={-0.03}>
            No score yet
          </Txt>
          <Txt size={15} color={C.muted}>
            Open Food Facts doesn’t say how processed this product is, so we can’t score it fairly.
          </Txt>
        </View>
      )}
      <Press
        onPress={() => setOpen(true)}
        style={{
          marginTop: 12,
          minHeight: 48,
          borderTopWidth: 1,
          borderTopColor: C.line,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <Txt size={15} weight={600} style={{ flex: 1 }}>
          How is this worked out?
        </Txt>
        <Icon name="chevron-right" size={18} color={C.text} strokeWidth={2} />
      </Press>
      <HowSheet visible={open} score={score} onClose={() => setOpen(false)} />
    </View>
  );
}

interface HowSheetProps {
  visible: boolean;
  score?: TraceScore | null;
  onClose: () => void;
}

// Mirrors the weights in services/scoring.ts.
export function HowSheet({ visible, score, onClose }: HowSheetProps) {
  const b = score?.breakdown;
  const parts = [
    {
      name: "How processed it is",
      share: "Half the score",
      mine: b ? `NOVA group ${b.nova.tier} of 4` : null,
      points: b?.nova.score,
    },
    {
      name: "Additives",
      share: "30%",
      mine: b ? `${b.additives.count} counted` : null,
      points: b?.additives.score,
    },
    {
      name: "Where it’s sold",
      share: "10%",
      mine: b
        ? {
            verified: "Listed as sold in the UK",
            imported: "Not listed as sold in the UK",
            unknown: "No country listed",
          }[b.provenance.status]
        : null,
      points: b?.provenance.score,
    },
    {
      name: "Nutrition per 100 g",
      share: "10%",
      mine: b ? "Sugar, salt, saturated fat, fibre and protein" : null,
      points: b?.nutrition.score,
    },
  ];
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Heading size={24}>How scores work</Heading>
      <Txt color={C.muted} leading={1.5} style={{ marginTop: 8 }}>
        Trace gives each part points out of 100, then adds them up by how much each part counts.
      </Txt>
      <View style={{ marginTop: 10 }}>
        {parts.map((p) => (
          <View
            key={p.name}
            accessible
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: C.line,
            }}
          >
            <View style={{ flex: 1 }}>
              <Txt weight={600}>{p.name}</Txt>
              <Txt size={14} color={C.muted}>
                {p.mine ? `${p.share} · ${p.mine}` : p.share}
              </Txt>
            </View>
            {p.points !== undefined ? <Txt weight={600}>{p.points}</Txt> : null}
          </View>
        ))}
      </View>
      <Txt size={15} color={C.muted} leading={1.5} style={{ marginTop: 14 }}>
        These are Trace’s own rules and they’re still being reviewed. The score describes what’s
        listed on the pack. It isn’t medical advice. Product facts come from Open Food Facts.
      </Txt>
      <Press
        accessibilityRole="link"
        onPress={() => void Linking.openURL("https://world.openfoodfacts.org/nova")}
        style={{ minHeight: 44, justifyContent: "center" }}
      >
        <Txt size={15} weight={600} style={{ textDecorationLine: "underline" }}>
          What NOVA groups mean
        </Txt>
      </Press>
      <PillButton full height={54} label="Got it" onPress={onClose} style={{ marginTop: 12 }} />
    </Sheet>
  );
}
