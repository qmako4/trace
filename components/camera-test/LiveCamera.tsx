// Camera view for the camera test. Reads text live with Google ML Kit and
// takes the photo that all three readers are compared on.

import { View } from "react-native";
import {
  Camera,
  CommonResolutions,
  useCameraDevice,
  useFrameOutput,
  type CameraPhotoOutput,
} from "react-native-vision-camera";
import { useTextRecognition, type TextRecognitionOptions } from "react-native-vision-camera-ocr-plus";
import { scheduleOnRN } from "react-native-worklets";
import { Txt } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";
import { REGION } from "@/services/cameraTest";

const pct = (n: number) => `${n * 100}%` as const;
const AREA = {
  left: pct(REGION.left),
  top: pct(REGION.top),
  width: pct(REGION.width),
  height: pct(REGION.height),
};
const OCR: TextRecognitionOptions = { language: "latin", frameSkipThreshold: 1, scanRegion: AREA };

interface LiveCameraProps {
  active: boolean;
  zoom: number;
  photoOutput: CameraPhotoOutput;
  onText: (text: string) => void;
  onError: (error: Error) => void;
}

export function LiveCamera({ active, zoom, photoOutput, onText, onError }: LiveCameraProps) {
  const device = useCameraDevice("back", { physicalDevices: ["wide-angle"] });
  const { scanText } = useTextRecognition(OCR);
  const frameOutput = useFrameOutput({
    targetResolution: CommonResolutions.FHD_4_3,
    pixelFormat: "yuv",
    onFrame: (frame) => {
      "worklet";
      try {
        const { resultText } = scanText(frame);
        if (resultText) scheduleOnRN(onText, resultText);
      } finally {
        frame.dispose();
      }
    },
    onFrameDropped: () => undefined,
  });

  return (
    <View style={{ width: "100%", aspectRatio: 3 / 4, backgroundColor: "#232325" }}>
      {device ? (
        <Camera
          style={{ flex: 1 }}
          device={device}
          isActive={active}
          zoom={zoom}
          outputs={[frameOutput, photoOutput]}
          enableNativeTapToFocusGesture
          onError={onError}
        />
      ) : (
        <Txt color={C.white} style={{ padding: 24 }}>
          No back camera found.
        </Txt>
      )}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          ...AREA,
          borderWidth: 2,
          borderColor: C.white,
          borderRadius: 12,
        }}
      />
    </View>
  );
}
