import { InfoScreen } from "@/components/ui/InfoScreen";

export default function Methodology() {
  return (
    <InfoScreen
      title="How the Trace score works"
      intro="The Trace score (0 to 100) summarises how processed a product is, using data from Open Food Facts. It is a guide to what's in a product, not a health rating or medical advice."
      sections={[
        {
          heading: "Processing (50%)",
          paragraphs: [
            "Based on the product's NOVA group, a classification of foods by how much they are processed, as recorded in Open Food Facts. NOVA 1 (unprocessed or minimally processed) scores highest and NOVA 4 (ultra-processed) lowest. If no NOVA group is recorded, the score uses a middle value and the result says there isn't enough data.",
          ],
          links: [
            { label: "Open Food Facts: NOVA groups", url: "https://world.openfoodfacts.org/nova" },
          ],
        },
        {
          heading: "Additives (30%)",
          paragraphs: [
            "Counts the additives listed for the product. A short list of additives is flagged, including the six food colours that must be labelled 'may have an adverse effect on activity and attention in children'. Flagged additives and a high additive count lower the score.",
          ],
          links: [
            {
              label: "Food Standards Agency: Food additives (GOV.UK)",
              url: "https://www.gov.uk/government/publications/food-additives",
            },
          ],
        },
        {
          heading: "Where it was made (10%)",
          paragraphs: [
            "Uses the origin and manufacturing place recorded on the product. Products made in the UK score higher than those made elsewhere. If neither is recorded, the score uses a middle value and shows it as unknown. Where a product is sold is not used.",
          ],
        },
        {
          heading: "Nutrition (10%)",
          paragraphs: [
            "Uses sugar, salt and saturated fat per 100 g, with the UK front-of-pack 'high' thresholds (more than 22.5 g sugar, 1.5 g salt or 5 g saturated fat per 100 g) lowering the score, and fibre and protein raising it slightly.",
          ],
          links: [
            {
              label: "GOV.UK: Front-of-pack nutrition labelling guidance",
              url: "https://www.gov.uk/government/publications/front-of-pack-nutrition-labelling-guidance",
            },
          ],
        },
        {
          heading: "Limits",
          paragraphs: [
            "The score depends on what contributors have entered in Open Food Facts, which can be missing or wrong. It does not consider allergies, intolerances or your own diet. If you have a medical condition, speak to a health professional.",
          ],
        },
      ]}
    />
  );
}
