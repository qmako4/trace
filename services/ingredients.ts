// Reads the ingredients list on a product. Pure functions, no React Native
// imports, tested in scripts/ingredients.test.ts.
//
// Everything shown comes from the pack text or from Open Food Facts tags.
// The only added wording is a plain line on what an ingredient or a kind of
// additive (emulsifier, preservative…) is.

import type { OFFProduct } from "@/types";

export const FLAG_OPTIONS = ["Milk", "Nuts", "Gluten", "Egg", "Soy"] as const;
export type Flag = (typeof FLAG_OPTIONS)[number];

// ─── Splitting the list ───────────────────────────────────────────────

export interface Ingredient {
  name: string;
  raw: string; // the whole entry as printed, with its brackets
  additive: boolean;
  about: string | null; // one plain line on what it is
  detail: string;
}

// What common ingredients are, in our own words. First match wins, tested
// against the name without its brackets.
const ABOUT: Array<[RegExp, string]> = [
  [/\b(?:glucose|fructose|corn|invert|golden|maple|agave|rice)[\w\s-]*syrup\b/i, "A sugar syrup. It counts as added sugar."],
  [/\bsugar\b(?!\s?snap)/i, "Added to make food sweet."],
  [/\bdextrose\b/i, "Another name for glucose, a simple sugar."],
  [/\bhoney\b/i, "Made by bees. It counts as added sugar."],
  [/\bmaltodextrin\b/i, "A starch broken down into a fine powder, used to thicken or bulk out food."],
  [/\bmodified[\w\s]*starch\b/i, "Starch changed so it thickens food better."],
  [/\bstarch\b/i, "The thickening part of foods like maize, wheat or potato."],
  [/\bhydrogenated\b/i, "An oil processed to make it solid."],
  [/\bpalm\b/i, "Oil or fat from the fruit of the palm tree."],
  [/\bcocoa butter\b/i, "The natural fat in cocoa beans."],
  [/\b(?:cocoa mass|cocoa liquor|chocolate liquor)\b/i, "Ground cocoa beans with nothing added."],
  [/\bcocoa\b/i, "Ground cocoa beans with some of the fat pressed out."],
  [/\bolive oil\b/i, "Oil pressed from olives."],
  [/\b(?:sunflower|rapeseed|vegetable|soya?|corn|coconut)\b[\w\s]*\boils?\b/i, "Oil pressed or extracted from plants."],
  [/\bwhey\b/i, "The liquid left from making cheese, usually dried."],
  [/\bprotein\b/i, "Protein separated out of a food such as milk, peas or soya."],
  [/\blactose\b/i, "The natural sugar in milk."],
  [/\bmilk powder\b|\bpowdered milk\b|\bdried\b.*\bmilk\b/i, "Milk with the water taken out."],
  [/\bbuttermilk\b/i, "The liquid left from making butter, or milk soured with cultures."],
  [/\b(?:coconut|almond|oat|soya?|rice) milk\b/i, "A plant drink, not dairy milk."],
  [/\bmilk fat\b|\bbutter\s?(?:fat|oil)\b/i, "The fat from dairy milk."],
  [/\bmilk\b(?! protein)/i, "Dairy milk."],
  [/\b(?:peanut|nut|shea) butter\b/i, "Ground nuts or nut fat, not dairy butter."],
  [/\bbutter\b(?!\s?beans?)/i, "Churned cream."],
  [/\bcheese\b|\bcheddar\b/i, "Made from milk, cultures and usually salt."],
  [/\bwhole\s?(?:meal|wheat|grain)\b|\boats?\b/i, "A whole grain, with its bran and fibre left in."],
  [/\bwheat\b.*\bflour\b|^flour\b/i, "Ground wheat. In the UK, white and brown flour has vitamins and minerals added by law."],
  [/\bbreadcrumbs?\b/i, "Dried, ground bread."],
  [/\bgluten\b(?![\s-]free)/i, "The protein in wheat, added to make dough stretchy."],
  [/\bmalt(?:ed)?\b/i, "Sprouted, dried grain, usually barley."],
  [/\byeast extract\b/i, "Made from yeast and used for savoury taste."],
  [/\byeast\b/i, "Makes dough rise."],
  [/\bflavou?rings?\b|\bflavou?rs?\b|\baroma\b/i, "Added for taste or smell. Packs don’t have to say exactly what’s in it."],
  [/\bsalt\b/i, "Added for taste and to help food keep."],
  [/\b(?:carbonated|sparkling) water\b/i, "Water made fizzy with carbon dioxide."],
  [/\bgelatine?\b/i, "Made from animal skin and bones. It makes food set."],
  [/\bpur[ée]e\b|\btomato paste\b/i, "Fruit or vegetables cooked down or crushed until smooth."],
  [/\bwater\b/i, "Plain water."],
  [/\bvinegar\b/i, "Gives a sharp taste and helps food keep."],
  [/\blive\b|\bcultures?\b|\bferments?\b/i, "Bacteria used to make yogurt or cheese."],
  [/\bconcentrates?\b|\bconcentrated\b/i, "Food or juice with most of the water taken out."],
];

const CATEGORY_INFO: Array<[RegExp, string]> = [
  [/^emulsif(?:ier|ying)/i, "An emulsifier. It helps oil and water stay mixed."],
  [/^preservative/i, "A preservative. It helps food keep for longer."],
  [/^colou?r/i, "A colour. It adds or restores colour."],
  [/^stabili[sz]er/i, "A stabiliser. It helps the texture stay the same."],
  [/^thickener/i, "A thickener. It makes food thicker."],
  [/^gelling agent/i, "A gelling agent. It gives food a jelly-like texture."],
  [/^acidity regulator/i, "An acidity regulator. It controls how acidic the food is."],
  [/^acid\b/i, "An acid. It makes food taste sharper."],
  [/^antioxidant/i, "An antioxidant. It slows down changes caused by air."],
  [/^sweetener/i, "A sweetener. It makes food taste sweet."],
  [/^flavou?r enhancer/i, "A flavour enhancer. It brings out the taste of the food."],
  [/^raising agent/i, "A raising agent. It helps dough or batter rise."],
  [/^anti-?caking agent/i, "An anti-caking agent. It stops powder from clumping."],
  [/^humectant/i, "A humectant. It stops food from drying out."],
  [/^glazing agent/i, "A glazing agent. It gives food a shiny or protective coating."],
  [/^firming agent/i, "A firming agent. It helps keep food firm."],
  [/^flour treatment agent/i, "A flour treatment agent. It is added to flour to improve dough."],
];

const E_NUMBER = /\be\s?-?(\d{3,4}[a-z]?)\b/i;

// Typed lists often miss a closing bracket, which would swallow everything
// after it. Those opening brackets are ignored.
function unclosedBrackets(text: string): Set<number> {
  const open: number[] = [];
  for (let i = 0; i < text.length; i++) {
    if ("([{".includes(text[i])) open.push(i);
    else if (")]}".includes(text[i])) open.pop();
  }
  return new Set(open);
}

// Pack wording that gets typed in with the list.
const NOT_INGREDIENT =
  /^(?:allergy advice|for allergens|see ingredients|made (?:using|with|from)|produced|packed|prepared (?:with|from|using)|per\b|may contain|suitable for|store\b|warning|typical|contains? (?:milk|nuts|gluten|wheat|soya?|egg)\b)/i;

// Splits on commas and semicolons that aren't inside brackets, and leaves
// decimal commas such as "2,5%" alone.
export function splitIngredients(text: string): string[] {
  const out: string[] = [];
  const unclosed = unclosedBrackets(text);
  let depth = 0;
  let current = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "(" || ch === "[" || ch === "{") depth += unclosed.has(i) ? 0 : 1;
    else if (ch === ")" || ch === "]" || ch === "}") depth = Math.max(0, depth - 1);
    const decimalComma =
      ch === "," && /\d/.test(text[i - 1] ?? "") && /\d/.test(text[i + 1] ?? "");
    if ((ch === "," || ch === ";") && depth === 0 && !decimalComma) {
      out.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  out.push(current);
  return out.map((s) => s.trim()).filter((s) => s.length > 0);
}

export function parseIngredients(text: string | null | undefined): Ingredient[] {
  if (!text) return [];
  const clean = text
    .replace(/_/g, "") // OFF marks allergens as _milk_
    .replace(/\s+/g, " ")
    .replace(/^\s*ingredients?\s*:\s*/i, "")
    .trim();
  const items = splitIngredients(clean)
    .map((raw) => raw.replace(/^[\s\-–*•.:]+|[\s\-–*•.:]+$/g, ""))
    .filter((item) => item && !NOT_INGREDIENT.test(item));
  return items.map((item) => {
    const category = CATEGORY_INFO.find(([re]) => re.test(item));
    const eNumber = E_NUMBER.exec(item);
    const bracket = /[([{](.+)[)\]}]/.exec(item);
    const percent = /(\d+(?:[.,]\d+)?)\s*%/.exec(item.replace(/[([{].*[)\]}]/, ""));

    const parts: string[] = [];
    if (eNumber) parts.push(`Listed with its E number, E${eNumber[1].toLowerCase()}.`);
    if (percent) parts.push(`Makes up ${percent[1].replace(",", ".")}% of the product.`);
    if (bracket && !/^\s*\d+(?:[.,]\d+)?\s*%\s*$/.test(bracket[1])) {
      parts.push(`The pack also says: ${bracket[1].trim()}.`);
    }

    const short = item
      .replace(/\s*[([{].*$/, "")
      .replace(/\s*\d+(?:[.,]\d+)?\s*%\s*/g, " ")
      .trim();
    const name = short || item;
    return {
      name: name.charAt(0).toUpperCase() + name.slice(1),
      raw: item,
      about: category?.[1] ?? ABOUT.find(([re]) => re.test(name))?.[1] ?? null,
      additive: !!category || !!eNumber,
      detail: parts.join(" "),
    };
  });
}

// ─── Flags ────────────────────────────────────────────────────────────

const FLAG_RULES: Record<Flag, { tags: string[]; words: RegExp }> = {
  Milk: {
    tags: ["en:milk"],
    words:
      /\b(milks?|buttermilk|butter|butterfat|cheeses?|cheddar|mozzarella|parmesan|cream|whey|casein|caseinates?|lactose|yogh?urts?|ghee|curds?)\b/gi,
  },
  Nuts: {
    tags: ["en:nuts", "en:peanuts"],
    words:
      /\b(almonds?|hazelnuts?|walnuts?|cashews?|pecans?|pistachios?|macadamias?|peanuts?|nuts?)\b/gi,
  },
  Gluten: {
    tags: ["en:gluten"],
    words: /\b(gluten|wheat|wheatgerm|barley|rye|oats?|oatmeal|spelt|kamut|semolina|durum|couscous)\b/gi,
  },
  Egg: { tags: ["en:eggs"], words: /\b(eggs?|albumen)\b/gi },
  Soy: {
    tags: ["en:soybeans"],
    words: /\b(soy|soya|soybeans?|soyabeans?|tofu|edamame|tempeh|miso)\b/gi,
  },
};

// Phrases that contain a trigger word but aren't that allergen.
const NOT_ALLERGENS: Record<Flag, RegExp | null> = {
  Milk: /\b(?:(?:coconut|almond|oat|soya?|rice|hemp|cashew|hazelnut)\s+(?:milk|cream|yogh?urt|butter)|(?:cocoa|cacao|peanut|nut|shea)\s+butter|butter\s?beans?|cream of tartar|(?:milk|dairy|lactose)[\s-]free)\b/gi,
  Nuts: /\b(?:nuts?[\s-]free|tiger nuts?)\b/gi,
  Gluten: /\bgluten[\s-]free\b/gi,
  Egg: /\begg[\s-]free\b/gi,
  Soy: /\b(?:soya?[\s-]free)\b/gi,
};

export interface FlagHit {
  flag: Flag;
  kind: "contains" | "may_contain";
  words: string[]; // the words on the pack that matched
}

export interface FlagCheck {
  hits: FlagHit[];
  // Flags we looked for and didn't find. Not the same as "free from".
  notFound: Flag[];
  // False when there is nothing to check against.
  canCheck: boolean;
}

export function checkFlags(product: OFFProduct, flags: readonly Flag[]): FlagCheck {
  const text = (product.ingredients_text ?? "").replace(/_/g, "");
  const allergens = product.allergens_tags ?? [];
  const traces = product.traces_tags ?? [];
  const canCheck = text.trim().length > 0 || allergens.length > 0;

  // "May contain" wording is a warning about traces, not an ingredient.
  const mayAt = text.search(/\b(?:may (?:also )?contain|traces? of)\b/i);
  const main = mayAt >= 0 ? text.slice(0, mayAt) : text;
  const may = mayAt >= 0 ? text.slice(mayAt) : "";

  const find = (flag: Flag, source: string): string[] => {
    const skip = NOT_ALLERGENS[flag];
    const cleaned = skip ? source.replace(skip, " ") : source;
    return [...new Set((cleaned.match(FLAG_RULES[flag].words) ?? []).map((w) => w.toLowerCase()))];
  };

  const hits: FlagHit[] = [];
  const notFound: Flag[] = [];
  for (const flag of flags) {
    const { tags } = FLAG_RULES[flag];
    const words = find(flag, main);
    const mayWords = find(flag, may);
    if (words.length > 0 || tags.some((t) => allergens.includes(t))) {
      hits.push({ flag, kind: "contains", words });
    } else if (mayWords.length > 0 || tags.some((t) => traces.includes(t))) {
      hits.push({ flag, kind: "may_contain", words: mayWords });
    } else {
      notFound.push(flag);
    }
  }
  return { hits, notFound, canCheck };
}

// ─── Nutrition ────────────────────────────────────────────────────────

export type NutrientLevel = "Low" | "Medium" | "High";

export interface NutrientTile {
  name: "Fat" | "Saturates" | "Sugars" | "Salt";
  value: number | null;
  level: NutrientLevel | null;
}

// UK front-of-pack traffic light cut-offs per 100 g and per 100 ml.
// Department of Health and FSA, "Guide to creating a front of pack
// nutrition label", tables 2 and 3.
export const LIMITS = {
  food: { Fat: [3, 17.5], Saturates: [1.5, 5], Sugars: [5, 22.5], Salt: [0.3, 1.5] },
  drink: { Fat: [1.5, 8.75], Saturates: [0.75, 2.5], Sugars: [2.5, 11.25], Salt: [0.3, 0.75] },
} as const;

// Dry or concentrated products that Open Food Facts can also tag as
// beverages: tea, instant coffee, chocolate and milk powders, squash.
// Bottled iced tea has its own tag and isn't under en:teas.
const NOT_READY_TO_DRINK = new Set([
  "en:beverage-preparations",
  "en:instant-beverages",
  "en:dehydrated-beverages",
  "en:dried-products-to-be-rehydrated",
  "en:cocoa-and-chocolate-powders",
  "en:milk-powders",
  "en:whole-milk-powder",
  "en:teas",
]);

// Ready to drink. Powders and concentrates list figures for the dry or
// undiluted product, so the per 100 ml drink limits don't apply to them.
// Plain milk is filed under dairies, not beverages. Squash is often tagged as
// a fizzy drink, so it's found by name.
export function isSquash(product: OFFProduct): boolean {
  return (
    (product.categories_tags ?? []).includes("en:beverages") &&
    /\b(?:squash|cordial)\b/i.test(product.product_name ?? "")
  );
}

export function isDrink(product: OFFProduct): boolean {
  const tags = product.categories_tags ?? [];
  return (
    !isSquash(product) &&
    (tags.includes("en:beverages") || tags.includes("en:milks")) &&
    !tags.some((t) => NOT_READY_TO_DRINK.has(t))
  );
}

export function nutritionTiles(product: OFFProduct): NutrientTile[] {
  const n = product.nutriments ?? {};
  const limits = isDrink(product) ? LIMITS.drink : LIMITS.food;
  const values: Array<[NutrientTile["name"], number | undefined]> = [
    ["Fat", n.fat_100g],
    ["Saturates", n["saturated-fat_100g"]],
    ["Sugars", n.sugars_100g],
    ["Salt", n.salt_100g],
  ];
  return values.map(([name, v]) => {
    if (typeof v !== "number") return { name, value: null, level: null };
    const [low, high] = limits[name];
    return { name, value: v, level: v <= low ? "Low" : v <= high ? "Medium" : "High" };
  });
}
