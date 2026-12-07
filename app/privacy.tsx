import { InfoScreen, type InfoSection } from "@/components/ui/InfoScreen";
import { PRIVACY_POLICY_URL, SUPPORT_EMAIL } from "@/config/app";

const sections: InfoSection[] = [
  {
    heading: "What Trace stores",
    paragraphs: [
      "Your account email, and what you save in the app: products you scan (barcode, product name, score and nutrition), producers you save, places you save and your daily targets. This is stored in our database, hosted by Supabase, and only you can read it.",
      "Trace does not store photos, and does not sell your data or show ads.",
    ],
  },
  {
    heading: "Your location",
    paragraphs: [
      "If you allow location, Trace uses it while the app is open to fetch air quality (Google), UV and weather (Open-Meteo), nearby farm shops (OpenStreetMap) and nearby bathing waters (Environment Agency). Those services receive your approximate coordinates to answer the request. You can instead pick a place by hand.",
    ],
  },
  {
    heading: "Barcodes",
    paragraphs: [
      "When you scan a barcode, Trace looks it up in its copy of Open Food Facts and, if needed, on Open Food Facts and Open Beauty Facts directly. Only the barcode is sent.",
    ],
  },
  {
    heading: "Deleting your data",
    paragraphs: [
      "You can delete your account in Profile. This permanently deletes your account and everything saved with it.",
    ],
  },
];

const contact: string[] = [];
if (SUPPORT_EMAIL) contact.push(`Questions about your data: ${SUPPORT_EMAIL}`);

export default function Privacy() {
  return (
    <InfoScreen
      title="Privacy"
      intro="What Trace stores, what it sends to other services, and how to delete it."
      sections={[
        ...sections,
        ...(contact.length || PRIVACY_POLICY_URL
          ? [
              {
                heading: "Contact and full policy",
                paragraphs: contact,
                links: PRIVACY_POLICY_URL
                  ? [{ label: "Full privacy policy", url: PRIVACY_POLICY_URL }]
                  : [],
              },
            ]
          : []),
      ]}
    />
  );
}
