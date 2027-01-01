import { useState } from "react";
import { Linking, View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { Heading, PillButton, Press, Sheet, Txt } from "@/components/ui/kit";
import { Ring } from "@/components/ui/Ring";
import { C, scoreLevel } from "@/components/ui/theme";
import { DAY_LIMIT, LOW_CAP, PARTIAL_CAP, RED_CAP, RED_PENALTY, WEIGHTS } from "@/services/scoring";
import type { PartialScore, SugarSalt, TraceScore } from "@/types";

// Why there's no full score: we don't score this kind of product, the
// processing group is missing, or the sugar or salt is.
export type ScoreGap = "not_scored" | "processing" | "figures";

interface ScoreCardProps {
  name: string;
  brand: string | null;
  score: TraceScore | null;
  partial: PartialScore | null;
  gap: ScoreGap | null;
  fromPack: boolean; // the ingredients came from the person, not Open Food Facts
  onAddIngredients: () => void;
}

const NO_SCORE: Record<ScoreGap, string> = {
  not_scored: "We don’t score alcohol, supplements, baby milk or baby food.",
  processing: "Open Food Facts doesn’t have enough about this product for a score.",
  figures: "The sugar or salt isn’t listed, so we can’t score this fairly.",
};

export function ScoreCard({ name, brand, score, partial, gap, fromPack, onAddIngredients }: ScoreCardProps) {
  const [open, setOpen] = useState(false);
  const value = score?.score ?? partial?.score ?? null;
  const level = value === null ? null : scoreLevel(value);

  return (
    <View style={{ backgroundColor: C.white, borderRadius: 24, paddingHorizontal: 18, paddingTop: 20, paddingBottom: 6 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 18 }}>
        {level && value !== null ? (
          <View
            accessible
            accessibilityLabel={`${score ? "Score" : "Partial score"} ${value} out of 100, ${level.word}`}
          >
            <Ring size={112} stroke={11} value={value} color={level.color} trackColor={C.line}>
              <Txt size={38} weight={700} leading={1.1} tracking={-0.04} maxFontSizeMultiplier={1.1}>
                {value}
              </Txt>
              <Txt size={13} leading={1.2} color={C.muted} maxFontSizeMultiplier={1.1}>
                out of 100
              </Txt>
            </Ring>
          </View>
        ) : null}
        <View style={{ flex: 1, alignItems: "flex-start" }}>
          <Txt size={14} color={C.muted}>
            {brand || "No brand listed"}
          </Txt>
          <Txt size={22} weight={700} leading={1.2} tracking={-0.03} accessibilityRole="header">
            {name}
          </Txt>
          <View
            style={{
              marginTop: 8,
              minHeight: 30,
              paddingHorizontal: 14,
              paddingVertical: 3,
              borderRadius: 999,
              backgroundColor: level?.color ?? C.fill,
              justifyContent: "center",
            }}
          >
            <Txt size={14} weight={700} color={level?.on ?? C.text}>
              {level ? (score ? level.word : `${level.word}, partial score`) : "No score yet"}
            </Txt>
          </View>
        </View>
      </View>
      {!level ? (
        <Txt size={15} color={C.muted} style={{ marginTop: 12 }}>
          {NO_SCORE[gap ?? "figures"]}
        </Txt>
      ) : null}
      <PenaltyNote points={score?.additivePenalty ?? partial?.additivePenalty ?? 0} />
      {!score && partial ? (
        <Txt size={15} color={C.muted} style={{ marginTop: 14 }}>
          {fromPack
            ? "The ingredients you added don’t show how processed this is, so that part is left out."
            : "We don’t know how processed this is, so that part is left out."}{" "}
          It can’t score above {PARTIAL_CAP}.
        </Txt>
      ) : null}
      {score && fromPack ? (
        <Txt size={15} color={C.muted} style={{ marginTop: 14 }}>
          Worked out from the ingredients you added. The processing group is our estimate.
        </Txt>
      ) : null}
      {gap === "processing" || fromPack ? (
        <PillButton
          label={fromPack ? "Edit the ingredients" : "Add the ingredients"}
          onPress={onAddIngredients}
          bg={fromPack ? C.fill : C.text}
          color={fromPack ? C.text : C.white}
          style={{ marginTop: 14 }}
        />
      ) : null}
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
      <HowSheet
        visible={open}
        score={score}
        partial={partial}
        fromPack={fromPack}
        onClose={() => setOpen(false)}
      />
    </View>
  );
}

export function PenaltyNote({ points }: { points: number }) {
  if (points === 0) return null;
  return (
    <View
      accessible
      style={{ marginTop: 16, borderRadius: 14, backgroundColor: "#fbece5", paddingVertical: 11, paddingHorizontal: 14 }}
    >
      <Txt size={15} weight={600} color="#a53a0e">
        {points} {points === 1 ? "point" : "points"} off for a higher concern additive
      </Txt>
    </View>
  );
}

interface HowSheetProps {
  visible: boolean;
  score?: TraceScore | null;
  partial?: PartialScore | null;
  fromPack?: boolean;
  onClose: () => void;
}

function sugarSaltText({ sugar, salt, juice, drink }: SugarSalt): string {
  const g = (n: number) => `${Number(n.toFixed(1))} g`;
  const per = `per 100 ${drink ? "ml" : "g"}`;
  const first = sugar > 0 ? `${g(sugar)} ${juice ? "juice sugar" : "sugar"}` : "No added sugar";
  return `${first} and ${g(salt)} salt ${per}`;
}

// Mirrors the rules in services/scoring.ts and docs/SCORING.md.
export function HowSheet({ visible, score, partial, fromPack, onClose }: HowSheetProps) {
  const b = score?.breakdown;
  const type = b?.type ?? partial?.type;
  const sugarSalt = b?.sugarSalt ?? partial?.sugarSalt;
  const total = WEIGHTS.type + WEIGHTS.sugarSalt;
  const share = (w: number) => (partial ? `About ${Math.round((w / total) * 100)}%` : `${w}%`);
  const parts = [
    {
      name: "Type of food",
      share: share(WEIGHTS.type),
      mine: type ? `${type.name}${type.studied ? "" : ", no study found"}` : null,
      points: type?.points,
    },
    {
      name: "How processed it is",
      share: partial ? "Left out" : `${WEIGHTS.nova}%`,
      mine: b
        ? `Group ${b.nova.tier} of 4${fromPack || b.nova.estimated ? ", our estimate" : ""}`
        : null,
      points: b?.nova.points,
    },
    {
      name: "Added sugar and salt",
      share: share(WEIGHTS.sugarSalt),
      mine: sugarSalt ? sugarSaltText(sugarSalt) : "The worse of the two counts",
      points: sugarSalt ? Math.round(sugarSalt.points) : undefined,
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
      {score?.cappedFrom != null ? (
        <Txt size={15} weight={600} leading={1.5} style={{ marginTop: 14 }}>
          The parts add up to {score.cappedFrom}, but{" "}
          {score.breakdown.type.treat
            ? "sweet and savoury snacks"
            : "food with a day’s sugar or salt in 100 g"}{" "}
          can’t score above {LOW_CAP}.
        </Txt>
      ) : null}
      <Txt size={15} color={C.muted} leading={1.5} style={{ marginTop: 14 }}>
        Type of food comes from studies that followed what people eat, and how long they live, for years. Nuts,
        olive oil, whole grains, vegetables, fish and yogurt do best. Sugary drinks and processed
        meat do worst. Sweet and savoury snacks can’t score above {LOW_CAP}, which is our own rule.
      </Txt>
      <Txt size={15} color={C.muted} leading={1.5} style={{ marginTop: 10 }}>
        For sugar and salt, a day’s limit in 100 g gets no points: {DAY_LIMIT.sugar} g of sugar or{" "}
        {DAY_LIMIT.salt} g of salt. Drinks count a 330 ml can. Packs don’t say
        how much sugar was added, so if any was, we count it all.
      </Txt>
      <Txt size={15} color={C.muted} leading={1.5} style={{ marginTop: 10 }}>
        If we don’t know how processed a product is, it gets a partial score of up to {PARTIAL_CAP}.
        If you add the ingredients from the pack, we estimate it from the rules Open Food Facts
        publishes.
      </Txt>
      <Txt size={15} color={C.muted} leading={1.5} style={{ marginTop: 10 }}>
        If a product has an additive marked red, we take {RED_PENALTY} points off and it can’t score
        above {RED_CAP}. Red means a health body says it could cause cancer or isn’t safe, or UK packs
        must carry a health warning. How many points to take off is our own choice.
      </Txt>
      <Txt size={15} color={C.muted} leading={1.5} style={{ marginTop: 10 }}>
        These studies show links, not proof. How much each part counts is our own choice. The
        score isn’t medical advice. Product facts come from Open Food Facts.
      </Txt>
      <Press
        accessibilityRole="link"
        onPress={() => void Linking.openURL("https://world.openfoodfacts.org/nova")}
        style={{ minHeight: 44, justifyContent: "center" }}
      >
        <Txt size={15} weight={600} style={{ textDecorationLine: "underline" }}>
          What the processing groups mean
        </Txt>
      </Press>
      <PillButton full height={54} label="Got it" onPress={onClose} style={{ marginTop: 12 }} />
    </Sheet>
  );
}
