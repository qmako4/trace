import { requireNativeModule } from "expo";

interface PackTextReader {
  cropPhoto(source: string, target: string, region: number[]): Promise<void>;
  readWithVision(photo: string, fast: boolean): Promise<string>;
}

export default requireNativeModule<PackTextReader>("PackTextReader");
