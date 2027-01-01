// Negatives and positives under the score. Each row opens to say why it
// counts and where that comes from. Takes plain data from
// services/reasons.ts, so any scan result can use it.

import { useState } from "react";
import { View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { Heading, Press, Txt } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";
import { worstConcern, type Additive } from "@/services/additives";
import type { Reason, Reasons } from "@/services/reasons";
import { CONCERN, Dot, SourceLink } from "./concern";

const TONE = {
  negatives: { title: "Negatives", bg: "#fbece5", fg: "#a53a0e" },
  positives: { title: "Positives", bg: "#e9f6e2", fg: "#1f6a14" },
  other: { title: "Good to know", bg: "#f0f0f2", fg: "#55555a" },
} as const;
type Group = keyof typeof TONE;

export function ReasonCards({ reasons }: { reasons: Reasons }) {
  // Whatever there's more of goes first.
  const groups: Group[] =
    reasons.positives.length > reasons.negatives.length
      ? ["positives", "negatives", "other"]
      : ["negatives", "positives", "other"];
  return (
    <>
      {groups.map((g) =>
        reasons[g].length > 0 ? <ReasonCard key={g} group={g} rows={reasons[g]} /> : null,
      )}
    </>
  );
}

function ReasonCard({ group, rows }: { group: Group; rows: Reason[] }) {
  const tone = TONE[group];
  return (
    <View
      style={{
        marginTop: 12,
        backgroundColor: C.white,
        borderRadius: 24,
        paddingHorizontal: 18,
        paddingTop: 18,
        paddingBottom: 6,
      }}
    >
      <Heading>{tone.title}</Heading>
      {rows.map((r, i) => (
        <ReasonRow key={r.id} reason={r} tone={tone} last={i === rows.length - 1} />
      ))}
    </View>
  );
}

interface ReasonRowProps {
  reason: Reason;
  tone: { bg: string; fg: string };
  last: boolean;
}

function ReasonRow({ reason: r, tone, last }: ReasonRowProps) {
  const [open, setOpen] = useState(false);
  const worst = r.additives ? worstConcern(r.additives) : null;
  return (
    <View style={{ borderBottomWidth: last ? 0 : 1, borderBottomColor: C.line }}>
      <Press
        onPress={() => setOpen((o) => !o)}
        accessibilityState={{ expanded: open }}
        style={{ flexDirection: "row", alignItems: "center", gap: 13, paddingVertical: 13 }}
      >
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: 13,
            backgroundColor: tone.bg,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name={r.icon} size={22} color={tone.fg} />
        </View>
        <View style={{ flex: 1 }}>
          <Txt weight={600} leading={1.3}>
            {r.title}
          </Txt>
          <Txt size={14} leading={1.35} color={C.muted}>
            {r.subtitle}
          </Txt>
        </View>
        {r.value ? (
          <Txt size={15} weight={700}>
            {r.value}
          </Txt>
        ) : null}
        {worst ? <Dot concern={worst} /> : null}
        <Icon
          name="chevron-down"
          size={18}
          color="#85858b"
          strokeWidth={2}
          style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}
        />
      </Press>
      {open ? (
        <View style={{ paddingBottom: 12 }}>
          {r.additives?.map((a, _, list) => (
            <AdditiveRow key={a.code} additive={a} startOpen={list.length === 1} />
          ))}
          <Txt size={15} leading={1.5} color="#3f3f44" style={r.additives ? { marginTop: 4 } : undefined}>
            {r.detail}
          </Txt>
          {r.source ? <SourceLink source={r.source} /> : null}
        </View>
      ) : null}
    </View>
  );
}

// Opens on its own when it's the only one.
export function AdditiveRow({ additive: a, startOpen }: { additive: Additive; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <View style={{ backgroundColor: C.fill, borderRadius: 16, paddingHorizontal: 14, marginBottom: 8 }}>
      <Press
        onPress={() => setOpen((o) => !o)}
        accessibilityState={{ expanded: open }}
        style={{ paddingVertical: 12 }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Txt size={15} weight={600} leading={1.3} style={{ flex: 1 }}>
            {a.name}
          </Txt>
          <Dot concern={a.concern} size={10} />
          <Txt size={13} weight={600}>
            {CONCERN[a.concern].word}
          </Txt>
        </View>
        {a.name !== a.code ? (
          <Txt size={13} color={C.muted}>
            {a.kind ? `${a.code} · ${a.kind}` : a.code}
          </Txt>
        ) : null}
      </Press>
      {open ? (
        <View style={{ paddingBottom: a.sources.length > 0 ? 4 : 12, gap: 10 }}>
          {a.facts.map((f) => (
            <View key={f.title}>
              <Txt size={14} weight={700}>
                {f.title}
              </Txt>
              <Txt size={15} leading={1.5} color="#3f3f44">
                {f.text}
              </Txt>
            </View>
          ))}
          {a.sources.length > 0 ? (
            <View>
              <Txt size={14} weight={700}>
                Read more
              </Txt>
              {a.sources.map((s) => (
                <SourceLink key={s.url} source={s} />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
