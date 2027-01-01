// The good and bad points shown under a score. They come from the same facts
// as the score (services/scoring.ts), plus additives and fibre, which are
// shown but don't change it. Tested in scripts/reasons.test.ts.

import type { FoodType, OFFProduct } from "@/types";
import { additivesFor, worstConcern, type Additive, type Source } from "./additives";
import { foodType, isScored } from "./foodTypes";
import { isDrink } from "./ingredients";
import { additivesIn } from "./packIngredients";
import { DAY_LIMIT, LOW_CAP, sugarAndSalt } from "./scoring";

export type ReasonIcon = "sugar" | "salt" | "factory" | "food" | "leaf" | "additive" | "fibre";

export interface Reason {
  id: string;
  icon: ReasonIcon;
  title: string;
  subtitle: string;
  value: string | null;
  detail: string;
  source: Source | null;
  additives?: Additive[]; // listed one by one when opened
}

export interface Reasons {
  negatives: Reason[];
  positives: Reason[];
  other: Reason[]; // facts that are neither
}

const PMC = "https://pmc.ncbi.nlm.nih.gov/articles/";
const SUGAR_REVIEW: Source = { name: "2023 sugar review", url: `${PMC}PMC10074550` };
const SALT_STUDY: Source = { name: "2021 salt study", url: "https://www.pubmed.gov/34767706/" };
const NOVA_REVIEW: Source = { name: "2024 BMJ review", url: `${PMC}PMC10899807` };
const FOOD_REVIEW: Source = { name: "Review of food groups", url: `${PMC}PMC11931306/` };

const TYPE_SOURCES: Record<string, Source> = {
  Milk: { name: "Dairy review", url: `${PMC}PMC12873575` },
  Cheese: { name: "Dairy review", url: `${PMC}PMC12873575` },
  "Olive oil": { name: "Olive oil review", url: `${PMC}PMC9623257/` },
  "Sweet snack": { name: "Study of 114,000 adults", url: `${PMC}PMC11077436` },
  "Savoury snack": { name: "Study of 114,000 adults", url: `${PMC}PMC11077436` },
  "Sugary drink": { name: "Drinks review", url: `${PMC}PMC8402166/` },
  "Diet drink": { name: "Drinks review", url: `${PMC}PMC8402166/` },
  Butter: { name: "Butter and plant oils study", url: "https://www.eurekalert.org/news-releases/1075754" },
  "Vegetable oil": { name: "Butter and plant oils study", url: "https://www.eurekalert.org/news-releases/1075754" },
  "Dark chocolate": { name: "Dark chocolate study", url: "https://pubmed.ncbi.nlm.nih.gov/39631943/" },
};

const TYPE_NOTES: Record<string, string> = {
  "Diet drink": "Studies link them with earlier death, but people already at risk may be more likely to choose them.",
  "Dark chocolate": "Studies link it with a lower risk of type 2 diabetes. It’s still high in sugar or fat.",
  Milk: "Studies found no clear change in early deaths overall, but fewer heart deaths.",
  Cheese: "Studies found no clear change in early deaths overall, but fewer heart deaths.",
  Water: "Nothing better to drink. It’s what we compare other drinks with.",
};

function typeReason(t: FoodType): { good: boolean; reason: Reason } | null {
  const base = { id: "type", icon: "food" as const, value: null, title: t.name };
  const source = TYPE_SOURCES[t.name] ?? FOOD_REVIEW;
  if (t.treat) {
    return {
      good: false,
      reason: {
        ...base,
        subtitle: `Can’t score above ${LOW_CAP}`,
        detail: "Studies found no clear link between packaged snacks and early death. Keeping them in Low is our own rule.",
        source,
      },
    };
  }
  if (t.name === "Water") {
    return { good: true, reason: { ...base, subtitle: "The best everyday drink", detail: TYPE_NOTES.Water, source: null } };
  }
  if (!t.studied || (t.points > 20 && t.points < 75)) return null;
  const good = t.points >= 75;
  const [subtitle, text] =
    t.points === 100
      ? ["Linked with living longer", "In long-term studies, people who ate more of this tended to live longer."]
      : t.points === 75
        ? ["Some signs of benefit", "Long-term studies show some signs of benefit."]
        : t.points === 20
          ? ["Some signs of harm", "Long-term studies show some signs of harm."]
          : ["Linked with earlier death", "In long-term studies, people who had more of this tended to die earlier."];
  return {
    good,
    reason: {
      ...base,
      subtitle,
      detail: `${TYPE_NOTES[t.name] ?? text} This is a link, not proof.`,
      source,
    },
  };
}

const grams = (n: number) => `${Number(n.toFixed(n < 1 ? 2 : 1))} g`;

function additiveReason(product: OFFProduct): { where: keyof Reasons; reason: Reason } | null {
  // Open Food Facts misses some that the ingredients name. Chalk and vitamin C
  // are left to its tags, because flour and juice have them added as nutrients.
  const named = additivesIn(product.ingredients_text ?? "").filter((e) => e !== "e170" && e !== "e300");
  const list = additivesFor([...(product.additives_tags ?? []), ...named]);
  if (list.length === 0) {
    // No tags can also mean nobody has added the ingredients yet.
    if (!product.ingredients_text || (product.additives_n ?? 0) > 0) return null;
    return {
      where: "positives",
      reason: {
        id: "additives",
        icon: "additive",
        title: "No additives found",
        subtitle: "In the listed ingredients",
        value: null,
        detail: "We didn’t find any E numbers in the ingredients list. Flavourings don’t have E numbers, so they’re not counted.",
        source: null,
      },
    };
  }
  const worst = worstConcern(list);
  const high = list.filter((a) => a.concern === "high").length;
  const flagged = list.filter((a) => a.concern === "high" || a.concern === "some").length;
  const unrated = list.filter((a) => a.concern === "unrated").length;
  const subtitle =
    worst === "high"
      ? `${high} with a higher concern`
      : worst === "some"
        ? `${flagged} with some concern`
        : unrated > 0
          ? `${unrated} we haven’t rated yet`
          : "None with a known concern";
  return {
    where: flagged > 0 ? "negatives" : "other",
    reason: {
      id: "additives",
      icon: "additive",
      title: "Additives",
      subtitle,
      value: String(list.length),
      detail: "Additives don’t change the score.",
      source: null,
      additives: list,
    },
  };
}

export function reasonsFor(product: OFFProduct): Reasons {
  const out: Reasons = { negatives: [], positives: [], other: [] };
  const per = `per 100 ${isDrink(product) ? "ml" : "g"}`;
  const nova = product.nova_group;
  const type = foodType(product);
  const ss = sugarAndSalt(product, type.juice);
  const plain = nova === 1 || !!product.ingredients_text;

  if (ss && ss.sugar > 0) {
    const kind = ss.juice ? "juice sugar" : "added sugar";
    const word = ss.sugarPoints < 50 ? "High in" : ss.sugarPoints < 80 ? "Some" : "Low in";
    const portion = ss.drink
      ? `A 330 ml can has about ${grams(ss.sugar * 3.3)}.`
      : `100 g has ${grams(ss.sugar)}.`;
    out[ss.sugarPoints < 80 ? "negatives" : "positives"].push({
      id: "sugar",
      icon: "sugar",
      title: `${word} ${kind}`,
      subtitle: per,
      value: grams(ss.sugar),
      detail: `${portion} We use ${DAY_LIMIT.sugar} g as the most for a whole day. ${
        ss.juice
          ? "Sugar in juice counts the same way as added sugar."
          : "Packs don’t split added from natural sugar, so this can include some natural sugar."
      }`,
      source: SUGAR_REVIEW,
    });
  } else if (ss && plain) {
    const natural = product.nutriments.sugars_100g;
    out.positives.push({
      id: "sugar",
      icon: "sugar",
      title: "No added sugar",
      subtitle: natural ? `${grams(natural)} natural sugar ${per}` : per,
      value: natural ? null : "0 g",
      detail: "We didn’t find sugar, syrup or honey in the ingredients.",
      source: SUGAR_REVIEW,
    });
  }

  if (ss && typeof product.nutriments.salt_100g === "number" && (ss.saltPoints < 70 || ss.saltPoints >= 94)) {
    const high = ss.saltPoints < 70;
    out[high ? "negatives" : "positives"].push({
      id: "salt",
      icon: "salt",
      title: high ? "High in salt" : "Low in salt",
      subtitle: per,
      value: grams(ss.salt),
      detail: `We use ${DAY_LIMIT.salt} g as the most for a whole day.${
        ss.drink ? " For drinks we count a 330 ml can." : ""
      }`,
      source: SALT_STUDY,
    });
  }

  const estimate = product.nova_estimated ? " This group is our estimate." : "";
  if (nova === 4) {
    out.negatives.push({
      id: "nova",
      icon: "factory",
      title: "Ultra-processed",
      subtitle: "Processing group 4 of 4",
      value: null,
      detail: `Studies link eating a lot of ultra-processed food with a higher risk of early death. Researchers rate that evidence as low certainty.${estimate}`,
      source: NOVA_REVIEW,
    });
  } else if (nova === 1 || nova === 2) {
    out.positives.push({
      id: "nova",
      icon: "leaf",
      title: nova === 1 ? "Barely processed" : "Simply processed",
      subtitle: `Processing group ${nova} of 4`,
      value: null,
      detail: `${
        nova === 1
          ? "Whole food, or food that’s only been cleaned, cut, dried, frozen or pasteurised."
          : "A kitchen basic made straight from whole food, like oil, butter or salt."
      }${estimate}`,
      source: NOVA_REVIEW,
    });
  }

  if (isScored(product)) {
    const t = typeReason(type);
    if (t) out[t.good ? "positives" : "negatives"].push(t.reason);
  }

  const fibre = product.nutriments.fiber_100g;
  if (typeof fibre === "number" && fibre >= 6) {
    out.positives.push({
      id: "fibre",
      icon: "fibre",
      title: "High in fibre",
      subtitle: per,
      value: grams(fibre),
      detail: "Food needs at least 6 g per 100 g to be called high in fibre on a pack. This doesn’t change the score.",
      source: { name: "Nutrition claims law", url: "https://www.legislation.gov.uk/eur/2006/1924/contents" },
    });
  }

  const a = additiveReason(product);
  if (a) out[a.where].push(a.reason);
  return out;
}
