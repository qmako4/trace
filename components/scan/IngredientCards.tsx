// "What's inside": a card for each ingredient with a plain line on what it
// is. Cards with a flagged additive come first and get a coloured edge.

import { useState } from "react";
import { View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { Heading, Note, PillButton, Press, Txt } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";
import { additivesFor, worstConcern, type Additive } from "@/services/additives";
import { parseIngredients, type Ingredient } from "@/services/ingredients";
import { additivesIn } from "@/services/packIngredients";
import { CONCERN, Dot } from "./concern";
import { AdditiveRow } from "./ReasonCards";

const FIRST = 8; // the rest sit behind "Show all"

interface Card extends Ingredient {
  additives: Additive[];
  flagged: "high" | "some" | null;
}

function toCards(text: string | null): Card[] {
  const cards = parseIngredients(text).map((g): Card => {
    const additives = additivesFor(additivesIn(g.raw));
    const worst = worstConcern(additives);
    return {
      ...g,
      // "Preservative (sodium nitrite)" is clearer as "Sodium nitrite".
      name: g.additive && additives.length > 0 ? additives.map((a) => a.name).join(", ") : g.name,
      detail: g.additive && additives.length > 0 ? "" : g.detail,
      additives,
      flagged: worst === "high" || worst === "some" ? worst : null,
    };
  });
  const rank = (c: Card) => (c.flagged === "high" ? 0 : c.flagged === "some" ? 1 : 2);
  return cards.sort((a, b) => rank(a) - rank(b)); // keeps pack order within each
}

export function IngredientCards({ text, fromPack }: { text: string | null; fromPack: boolean }) {
  const [all, setAll] = useState(false);
  const cards = toCards(text);
  const flagged = cards.some((c) => c.flagged);
  return (
    <View style={{ marginTop: 26 }}>
      <View style={{ paddingHorizontal: 4, marginBottom: 12 }}>
        <Heading>What’s inside</Heading>
        <Txt size={14} color={C.muted}>
          {cards.length === 0
            ? "Open Food Facts has no ingredients list for this product."
            : flagged
              ? "Flagged ones first, then in pack order"
              : "In pack order, biggest first"}
        </Txt>
      </View>
      <View style={{ gap: 10 }}>
        {(all ? cards : cards.slice(0, FIRST)).map((c, i) => (
          <IngredientCard key={`${i}-${c.name}`} card={c} />
        ))}
      </View>
      {!all && cards.length > FIRST ? (
        <PillButton
          label={`Show all ${cards.length}`}
          onPress={() => setAll(true)}
          bg={C.white}
          color={C.text}
          style={{ marginTop: 12, alignSelf: "center" }}
        />
      ) : null}
      {fromPack ? (
        <Note style={{ marginTop: 10, paddingHorizontal: 4 }}>
          You added this list from the pack. It’s kept on this phone only.
        </Note>
      ) : null}
    </View>
  );
}

function IngredientCard({ card: c }: { card: Card }) {
  const [open, setOpen] = useState(false);
  const opens = c.additives.length > 0 || c.detail.length > 0;
  const about = c.about ?? c.additives.find((a) => a.kind)?.kind;
  return (
    <View
      style={{
        backgroundColor: C.white,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: c.flagged ? CONCERN[c.flagged].color : C.white,
        paddingHorizontal: 16,
      }}
    >
      <Press
        disabled={!opens}
        onPress={() => setOpen((o) => !o)}
        accessibilityRole={opens ? "button" : "text"}
        accessibilityState={opens ? { expanded: open } : undefined}
        style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 }}
      >
        <View style={{ flex: 1 }}>
          <Txt weight={600} leading={1.3}>
            {c.name}
          </Txt>
          {about ? (
            <Txt size={14} leading={1.4} color={C.muted}>
              {about}
            </Txt>
          ) : null}
          {c.flagged ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 7, marginTop: 6 }}>
              <Dot concern={c.flagged} size={10} />
              <Txt size={13} weight={600}>
                {CONCERN[c.flagged].word}
              </Txt>
            </View>
          ) : null}
        </View>
        {opens ? (
          <Icon
            name="chevron-down"
            size={18}
            color="#85858b"
            strokeWidth={2}
            style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}
          />
        ) : null}
      </Press>
      {open ? (
        <View style={{ paddingBottom: 14 }}>
          {c.detail ? (
            <Txt size={15} leading={1.5} color="#3f3f44" style={{ marginBottom: c.additives.length ? 10 : 0 }}>
              {c.detail}
            </Txt>
          ) : null}
          {c.additives.map((a) => (
            <AdditiveRow key={a.code} additive={a} startOpen={c.additives.length === 1} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
