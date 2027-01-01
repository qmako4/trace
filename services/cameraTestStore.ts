// Keeps the camera test's photos and readings on this phone.

import { File, Directory, Paths } from "expo-file-system";
import { PhotoRecognizer } from "react-native-vision-camera-ocr-plus";
import PackTextReader from "@/modules/pack-text-reader";
import { buildReport, REGION, type PackResult, type Reader, type Reading } from "./cameraTest";

const folder = new Directory(Paths.document, "camera-test");
const index = new File(folder, "packs.json");
const photo = (id: string) => new File(folder, `${id}.jpg`);

export function loadPacks(): PackResult[] {
  return index.exists ? (JSON.parse(index.textSync()) as PackResult[]) : [];
}

export function savePacks(packs: PackResult[]): void {
  folder.create({ idempotent: true, intermediates: true });
  index.write(JSON.stringify(packs));
}

export function deletePhoto(id: string): void {
  if (photo(id).exists) photo(id).delete();
}

const READ: Record<Reader, (uri: string) => Promise<string>> = {
  mlkit: async (uri) => (await PhotoRecognizer({ uri })).resultText,
  accurate: (uri) => PackTextReader.readWithVision(uri, false),
  fast: (uri) => PackTextReader.readWithVision(uri, true),
};
const ORDER: Reader[] = ["mlkit", "accurate", "fast"];
let warm = false;

async function read(reader: Reader, uri: string): Promise<Reading> {
  const start = performance.now();
  try {
    const text = await READ[reader](uri);
    return { reader, ms: Math.round(performance.now() - start), text };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    return { reader, ms: Math.round(performance.now() - start), text: "", error };
  }
}

// Crops the photo, then times each reader on the same picture.
export async function readPhoto(id: string, source: string): Promise<Reading[]> {
  folder.create({ idempotent: true, intermediates: true });
  const { uri } = photo(id);
  await PackTextReader.cropPhoto(source, uri, [REGION.left, REGION.top, REGION.width, REGION.height]);
  // The first read also loads each model, which would make the first pack look slow.
  if (!warm) for (const reader of ORDER) await read(reader, uri);
  warm = true;
  const readings: Reading[] = [];
  for (const reader of ORDER) readings.push(await read(reader, uri));
  return readings;
}

export function writeReport(packs: PackResult[], phone: string): string {
  const report = new File(Paths.cache, "trace-camera-test.html");
  report.write(
    buildReport(packs, phone, (id) => (photo(id).exists ? photo(id).base64Sync() : null)),
  );
  return report.uri;
}
