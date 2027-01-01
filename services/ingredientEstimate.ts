// A score from the ingredients list alone, worked out on the phone with no
// internet. Used when someone scans a list instead of a barcode.
//
// The list doesn't say what the product is or how much sugar and salt it
// holds, so we estimate both and hand them to the normal scoring rules:
//   - type of food: from the first few ingredients (guessFood)
//   - sugar and salt: from how early they come, because UK packs list
//     ingredients from most to least. A percentage on the pack wins.
// The gram tables are medians for UK products in the Open Food Facts export of
// 28 December 2026. How close it gets is in docs/SCORING.md.

import type { OFFProduct, TraceScore } from "@/types";
import { hasAddedSugar } from "./foodTypes";
import { splitIngredients } from "./ingredients";
import { additivesIn, cleanPackText, estimateNova, listOnly, looksLikeIngredients } from "./packIngredients";
import { reasonsFor, type Reason, type Reasons } from "./reasons";
import { scoreIfKnown } from "./scoring";

// Grams per 100 g by place in the list: first, second, third…
const SUGAR_FOOD = [44, 20, 10, 6, 3.4, 3.4, 2.6, 2];
const SUGAR_DRINK = [4.5, 4.5, 4.5, 4];
const SALT_FOOD = [1, 1, 1, 1, 1, 0.85, 0.85, 0.8, 0.75, 0.65, 0.65];
const SALT_DRINK = [0.1];

export interface IngredientEstimate {
  score: TraceScore;
  product: OFFProduct;
  // 1 means it's the first ingredient. Null when it isn't listed.
  sugarPlace: number | null;
  saltPlace: number | null;
  // Words on the pack that only ultra-processed food tends to have.
  processedSigns: string[];
}

const at = (table: number[], place: number) => table[Math.min(place, table.length) - 1];

const SALT = /\b(?:salt|sodium chloride)\b/i;
const NOT_SALT = /\b(?:no added|without added|unsalted|low) salt\b/gi;
const FISH =
  /\b(?:tuna|salmon|cod|haddock|mackerel|sardines?|pollock|hake|anchov(?:y|ies)|trout|sea ?bass|prawns?|shrimps?|crab|mussels?|squid|herring|kippers?|basa|plaice|fish)\b/i;
const MEAT = /\b(?:pork|beef|lamb|ham|bacon|veal|venison)\b/i;
const POULTRY = /\b(?:chicken|turkey|duck)\b/i;
const CURED = /\b(?:nitrites?|nitrates?|e\s?-?25[0-2]|e\s?-?249|preservatives?|smoked?|cured?|ham|bacon|sausage|casings?)\b/i;
const NUTS =
  /\b(?:almonds?|hazelnuts?|walnuts?|cashews?|cashew nuts?|pecans?|pistachios?|macadamias?|brazil nuts?|peanuts?|mixed nuts|nuts)\b/i;
const PULSES =
  /^\W*beans\b|\b(?:lentils?|chick ?peas?|(?:kidney|haricot|cannellini|borlotti|black|butter|pinto|broad|edamame|soya?) ?beans?|split peas|tofu)\b/i;
const WHOLE_GRAIN =
  /\b(?:whole ?-?(?:grain|meal|wheat)|oats?|oatmeal|oat flakes|brown rice|quinoa|bulgur)\b/i;
const GRAIN = /\b(?:flour|wheat|rice|maize|corn|semolina|pasta|noodles?|barley|rye|spelt|couscous)\b/i;
const MILK = /\b(?:milk|cream|buttermilk)\b(?! chocolate)/i;
const PLANT_MILK = /\b(?:coconut|almond|oat|soya?|rice|cashew|hazelnut) (?:milk|cream)\b/i;
const CHOCOLATE = /\b(?:chocolate|cocoa)\b/i;
const OIL = /\b(?:oils?|fat|margarine)\b/i;

// The type of food as Open Food Facts category tags, so services/foodTypes.ts
// can give the points. An empty list means we can't tell.
function guessFood(items: string[], text: string, sugarPlace: number | null): string[] {
  const first = items[0] ?? "";
  const top = items.slice(0, 3).join(", ");
  const alone = items.length === 1;
  const sweet = sugarPlace !== null;

  if (/^\W*(?:carbonated |sparkling |spring |mineral |natural |still |filtered )*water\b/i.test(first)) {
    if (alone) return ["en:beverages", "en:waters"];
    const foodLike =
      OIL.test(text) || GRAIN.test(text) || MILK.test(text) || PULSES.test(text) || MEAT.test(text) ||
      /\b(?:starch|onions?|garlic|vinegar|mustard|egg|yeast)\b/i.test(text);
    if (!foodLike) return ["en:beverages"];
    return PULSES.test(top) ? ["en:legumes"] : ["en:sauces"];
  }
  if (/\bjuice\b/i.test(first) && !/lemon|lime|tomato/i.test(first) && !OIL.test(text) && items.length <= 6) {
    return ["en:beverages", "en:fruit-juices"];
  }

  if (/\b(?:oat|almond|soya?|rice|coconut|cashew|hazelnut) (?:drink|base)\b/i.test(first)) return ["en:beverages"];

  // Meat and fish are judged by the main ingredient.
  if (MEAT.test(first)) return CURED.test(text) ? ["en:prepared-meats"] : alone ? ["en:red-meats"] : ["en:meals"];
  if (POULTRY.test(first)) {
    return CURED.test(text) ? ["en:prepared-meats"] : items.length <= 4 ? ["en:chickens"] : ["en:meals"];
  }
  if (FISH.test(first)) return ["en:fishes"];

  if (/\b(?:olive oil)\b/i.test(first) && items.length <= 2) return ["en:olive-oils"];
  if (/\boils?\b/i.test(first) && items.length <= 2) return ["en:vegetable-oils"];
  if (/\beggs?\b/i.test(first) && alone) return ["en:eggs"];
  if (/^\W*(?:salted |unsalted )?butter\b(?! ?beans)/i.test(first) && items.length <= 2) return ["en:butters"];

  if (!PLANT_MILK.test(first) && (MILK.test(first) || /\b(?:cheese|yogh?urt)\b/i.test(first))) {
    if (/\b(?:rennet|cheese)\b/i.test(top + text) && !GRAIN.test(top)) return ["en:cheeses"];
    if (/\b(?:cultures?|yogh?urt|bifido\w*|lactobacillus)\b/i.test(text)) return ["en:yogurts"];
    if (/\bmilk\b/i.test(first) && alone) return ["en:milks"];
    if (sweet) return ["en:desserts"];
    return [];
  }

  // Sugar or chocolate near the top means a treat, whatever else is in it.
  if (sugarPlace === 1 || CHOCOLATE.test(first)) return ["en:sweet-snacks"];
  if (NUTS.test(first)) return sugarPlace !== null && sugarPlace <= 2 ? ["en:sweet-snacks"] : ["en:nuts"];
  if (WHOLE_GRAIN.test(first)) {
    return sugarPlace === 2 || CHOCOLATE.test(top) ? ["en:sweet-snacks"] : ["en:cereals-and-their-products", "en:rolled-oats"];
  }
  if (sugarPlace !== null && sugarPlace <= 3 && (GRAIN.test(top) || CHOCOLATE.test(top))) return ["en:sweet-snacks"];
  if (/\b(?:potato(?:es)?|maize|corn)\b/i.test(first) && !/flour/i.test(first) && OIL.test(items.slice(0, 2).join(", "))) {
    return ["en:salty-snacks"];
  }
  if (/\bpotato(?:es)?\b/i.test(first)) return alone ? ["en:potatoes"] : ["en:meals"];
  if (PULSES.test(first)) return ["en:legumes"];
  if (GRAIN.test(first)) {
    return /\b(?:cheese|tomato(?:es)?|chicken|beef|pork|mozzarella)\b/i.test(items.slice(1, 5).join(", "))
      ? ["en:meals"]
      : ["en:cereals-and-their-products"];
  }
  if (PRODUCE.test(first) && items.length <= 5) return ["en:vegetables", "en:fruits"];
  if (items.length > 6) return ["en:meals"];
  return [];
}

// More ingredients that, in Open Food Facts' UK products, are nearly always
// in group 4. The shared rules in packIngredients.ts leave them out.
const MORE_GROUP_4 =
  /\b(?:dextrose|glucose|stabili[sz]ers?|thickeners?|gelling agents?|modified (?:\w+ ){0,2}(?:starch|corn ?flour)|xanthan|guar gum|(?:wheat|vital) gluten|(?:protein|soya?|pea) (?:isolate|concentrate)|(?:di|tri|poly)phosphates?)\b/i;

// We only know English words, so a French or German list would look clean.
const NOT_ENGLISH =
  /\b(?:sucre|sel|huile|farine|eau|lait|beurre|zucker|salz|wasser|mehl|milch|weizen\w*|az[uú]car|sal|aceite|agua|harina|leche|zucchero|sale|olio|farina|acqua|latte|suiker|zout|bloem|cukier|sól|mąka|woda)\b/gi;

// The score can't be better than OK when we can't tell what the food is.
const UNKNOWN_CAP = 59;

// Plain single foods, such as "Apples" or "Carrots, peas", have nothing in
// the list that points to processing.
const PRODUCE =
  /\b(?:apples?|bananas?|oranges?|grapes?|pears?|mango(?:es)?|pineapples?|strawberr(?:y|ies)|raspberr(?:y|ies)|blueberr(?:y|ies)|cherr(?:y|ies)|dates?|raisins|sultanas|apricots?|prunes?|figs?|cranberr(?:y|ies)|peach(?:es)?|plums?|avocados?|tomato(?:es)?|carrots?|peas|sweetcorn|broccoli|cauliflower|spinach|cabbage|kale|onions?|peppers?|mushrooms?|cucumbers?|courgettes?|lettuce|beetroots?|parsnips?|swede|leeks?|green beans|vegetables?|fruits?)\b/i;

const PROCESSED_SIGNS: Array<[RegExp, string]> = [
  [/\bemulsif/i, "emulsifiers"],
  [/\bflavou?r(?:s|ings?)?\b(?! enhancer)/i, "flavourings"],
  [/\bcolou?r(?:s|ings?)?\b/i, "colours"],
  [/\b(?:sweeteners?|aspartame|acesulfame|sucralose|steviol)\b/i, "sweeteners"],
  [/\bflavou?r enhancers?\b/i, "flavour enhancers"],
  [/\b(?:glucose|fructose|corn)[\w\s-]{0,18}syrups?\b/i, "glucose syrup"],
  [/\bmaltodextrins?\b/i, "maltodextrin"],
  [/\bhydroly[sz]ed\b/i, "hydrolysed protein"],
  [/\bhydrogenated\b/i, "hydrogenated fat"],
  [/\b(?:whey|lactose(?![\s-]free)|casein)/i, "milk extracts"],
];

// "35%" on the ingredient itself, not on something inside its brackets.
function percentOf(item: string): number | null {
  const m = /(\d+(?:[.,]\d+)?)\s*%/.exec(item);
  const n = m ? Number(m[1].replace(",", ".")) : NaN;
  return n > 0 && n <= 100 ? n : null;
}

function placeOf(items: string[], test: (item: string) => boolean): number | null {
  const i = items.findIndex(test);
  return i < 0 ? null : i + 1;
}

const withText = (text: string) => ({ ingredients_text: text }) as OFFProduct;

// Null when the text doesn't look like an ingredients list, or is for
// something we don't score.
export function estimateFromIngredients(raw: string): IngredientEstimate | null {
  if (!looksLikeIngredients(raw)) return null;
  const text = listOnly(cleanPackText(raw));
  if (/\b(?:alcohol|infant|follow-on)\b/i.test(text)) return null;
  if (new Set((text.toLowerCase().match(NOT_ENGLISH) ?? [])).size >= 2) return null;
  const items = splitIngredients(text);

  // Salt or sugar on its own is a seasoning, not a food to rate.
  if (items.every((i) => /^\W*(?:[a-z]+ )?(?:salt|sugar)\W*$/i.test(i))) return null;

  const sugarPlace = placeOf(items, (i) => hasAddedSugar(withText(i)));
  const saltPlace = placeOf(items, (i) => SALT.test(i.replace(NOT_SALT, " ")));
  let tags = guessFood(items, text, sugarPlace);
  const drink = tags.includes("en:beverages");
  if (tags.length === 0 && items.every((i) => PRODUCE.test(i) || SALT.test(i))) {
    tags = ["en:vegetables", "en:fruits"];
  }

  const found = estimateNova(text);
  // Nothing in a short list points to processing: treat it as plain food.
  const nova = MORE_GROUP_4.test(text) ? 4 : (found ?? (items.length <= 4 ? 1 : 3));
  // Nothing we recognise at all, so there's nothing to judge.
  if (tags.length === 0 && found === null && nova !== 4) return null;

  const additives = additivesIn(text);
  const sugarItem = sugarPlace ? items[sugarPlace - 1] : "";
  const plainSugar = /^\W*(?:[a-z]+ )?sugar\b/i.test(sugarItem) ? percentOf(sugarItem) : null;
  const sugars = sugarPlace
    ? (plainSugar ?? at(drink ? SUGAR_DRINK : SUGAR_FOOD, sugarPlace))
    : tags.includes("en:fruit-juices")
      ? 9
      : 0;
  const salt = saltPlace
    ? (percentOf(items[saltPlace - 1].replace(/[([{].*$/, "")) ?? at(drink ? SALT_DRINK : SALT_FOOD, saltPlace))
    : 0.1;

  const product: OFFProduct = {
    code: "",
    product_name: null,
    brands: null,
    image_url: null,
    image_front_url: null,
    ingredients_text: text,
    ingredients_n: items.length,
    additives_n: additives.length,
    additives_tags: additives.map((e) => `en:${e}`),
    nova_group: nova,
    nutriscore_grade: null,
    ecoscore_grade: null,
    countries: null,
    countries_tags: [],
    origins: null,
    manufacturing_places: null,
    labels_tags: [],
    categories_tags: tags,
    nutriments: { sugars_100g: sugars, salt_100g: salt },
    from_pack: true,
    nova_estimated: true,
  };
  const worked = scoreIfKnown(product);
  if (!worked) return null;
  const score =
    tags.length === 0 && worked.score > UNKNOWN_CAP
      ? { ...worked, score: UNKNOWN_CAP, cappedFrom: worked.score }
      : worked;
  return {
    score,
    product,
    sugarPlace,
    saltPlace,
    processedSigns: PROCESSED_SIGNS.filter(([re]) => re.test(text)).map(([, name]) => name),
  };
}

const ordinal = (n: number) =>
  ["First", "Second", "Third", "Fourth", "Fifth", "Sixth"][n - 1] ?? `Number ${n}`;
const LIST_ORDER = "Packs list ingredients from most to least. The list doesn’t give grams, so this is a guess from its place.";

// The usual good and bad points, reworded so that nothing we guessed reads as
// a fact from the pack. The grams behind the score are never shown.
export function estimateReasons(e: IngredientEstimate): Reasons {
  const reword = (r: Reason): Reason => {
    if (r.id === "sugar" || r.id === "salt") {
      const place = r.id === "sugar" ? e.sugarPlace : e.saltPlace;
      const name = r.id === "sugar" ? "added sugar" : "salt";
      if (place === null) {
        if (r.title.endsWith("juice sugar")) {
          return { ...r, title: "Contains juice sugar", subtitle: "Counts like added sugar", value: null, detail: "Sugar in juice counts the same way as added sugar." };
        }
        return { ...r, title: `No ${name} listed`, subtitle: "In the ingredients we read", value: null, detail: `We didn’t find ${name} in the list. Check nothing was missed in the scan.` };
      }
      const level = r.title.startsWith("High") ? "high in" : r.title.startsWith("Some") ? "has some" : "low in";
      return {
        ...r,
        title: level === "has some" ? `Has some ${name}` : `Probably ${level} ${name}`,
        subtitle: `${ordinal(place)} in the list`,
        value: null,
        detail: LIST_ORDER,
      };
    }
    if (r.id === "type") {
      return { ...r, detail: `This type is our best guess from the first few ingredients. ${r.detail}` };
    }
    if (r.id === "nova" && e.processedSigns.length > 0) {
      return { ...r, subtitle: `Has ${e.processedSigns.slice(0, 3).join(", ")}` };
    }
    return r;
  };
  const all = reasonsFor(e.product);
  return {
    negatives: all.negatives.map(reword),
    positives: all.positives.map(reword),
    other: all.other.map(reword),
  };
}
