import { InfoScreen } from "@/components/ui/InfoScreen";

export default function DataSources() {
  return (
    <InfoScreen
      title="Data sources"
      intro="Where each number in Trace comes from. Trace does not create health data of its own."
      sections={[
        {
          heading: "Products",
          paragraphs: [
            "Product names, ingredients, additives, NOVA processing groups, origins and nutrition come from Open Food Facts, an open database built by contributors. Cosmetics come from Open Beauty Facts.",
            "Data is available under the Open Database License (ODbL). Product images are available under Creative Commons Attribution-ShareAlike. Entries can be incomplete or out of date: always check the pack.",
          ],
          links: [
            { label: "Open Food Facts", url: "https://world.openfoodfacts.org" },
            { label: "Open Beauty Facts", url: "https://world.openbeautyfacts.org" },
          ],
        },
        {
          heading: "Air quality",
          paragraphs: [
            "Current air quality and pollutant levels come from the Google Air Quality API for your location. For UK forecasts and health advice, Trace links to the UK government's Check air quality service.",
          ],
          links: [
            {
              label: "Google Air Quality API",
              url: "https://developers.google.com/maps/documentation/air-quality",
            },
            {
              label: "GOV.UK: Check air quality",
              url: "https://check-air-quality.service.gov.uk/",
            },
          ],
        },
        {
          heading: "UV and weather",
          paragraphs: [
            "UV index and weather come from Open-Meteo. UV bands follow the standard UV Index scale, and sun safety advice is from the NHS.",
          ],
          links: [
            { label: "Open-Meteo", url: "https://open-meteo.com" },
            {
              label: "NHS: Sunscreen and sun safety",
              url: "https://www.nhs.uk/live-well/seasonal-health/sunscreen-and-sun-safety/",
            },
          ],
        },
        {
          heading: "Bathing water",
          paragraphs: [
            "Beach water classifications come from the Environment Agency's bathing water data for England.",
          ],
          links: [
            {
              label: "Environment Agency bathing water data",
              url: "https://environment.data.gov.uk/bwq/profiles/",
            },
          ],
        },
        {
          heading: "Places and producers",
          paragraphs: [
            "Farm shops and similar places on the map come from OpenStreetMap, © OpenStreetMap contributors. Place search uses Open-Meteo geocoding and postcodes.io.",
          ],
          links: [
            { label: "OpenStreetMap copyright", url: "https://www.openstreetmap.org/copyright" },
          ],
        },
      ]}
    />
  );
}
