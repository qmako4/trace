// Camera test for the ingredients scanner. Only reachable in the separate
// "Trace Camera Test" build, see docs/CAMERA_TEST.md.

import { useState } from "react";
import { Linking, ScrollView, View } from "react-native";
import { useIsFocused } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { CommonResolutions, useCameraPermission, usePhotoOutput } from "react-native-vision-camera";
import { LiveCamera } from "@/components/camera-test/LiveCamera";
import { PackReadings } from "@/components/camera-test/PackReadings";
import { Chip, Note, PillButton, Title, Txt } from "@/components/ui/kit";
import { C, GUTTER } from "@/components/ui/theme";
import { useCameraTest, type Step } from "@/hooks/useCameraTest";
import { PACK_KINDS, type PackKind } from "@/services/cameraTest";

const TARGET = 20;
const ZOOMS = [1, 2, 3];
const BUTTON: Record<Step, string> = {
  ready: "Read this pack",
  live: "Hold still, reading…",
  photo: "Taking a photo…",
  reading: "Comparing the readers…",
};

export default function CameraTest() {
  const focused = useIsFocused();
  const permission = useCameraPermission();
  const photoOutput = usePhotoOutput({
    targetResolution: CommonResolutions.UHD_4_3,
    containerFormat: "jpeg",
  });
  const test = useCameraTest(photoOutput);
  const [kind, setKind] = useState<PackKind>("Box");
  const [zoom, setZoom] = useState(2);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const last = test.packs.at(-1);
  const problem = test.error ?? cameraError;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 48 }}>
        <View style={{ paddingHorizontal: GUTTER, paddingVertical: 12, gap: 2 }}>
          <Title>Camera test</Title>
          <Note>{`${test.packs.length} of ${TARGET} packs. Fit the ingredients inside the white frame.`}</Note>
        </View>
        {permission.hasPermission ? (
          <LiveCamera
            active={focused}
            zoom={zoom}
            photoOutput={photoOutput}
            onText={test.onLiveText}
            onError={(e) => setCameraError(e.message)}
          />
        ) : (
          <View style={{ padding: GUTTER }}>
            <PillButton
              full
              label="Allow the camera"
              onPress={() =>
                void (permission.canRequestPermission
                  ? permission.requestPermission()
                  : Linking.openSettings())
              }
            />
          </View>
        )}
        <View style={{ padding: GUTTER, gap: 14 }}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {PACK_KINDS.map((k) => (
              <Chip key={k} grow label={k} on={k === kind} onPress={() => setKind(k)} />
            ))}
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {ZOOMS.map((z) => (
              <Chip key={z} grow label={`${z}x`} on={z === zoom} onPress={() => setZoom(z)} />
            ))}
          </View>
          <PillButton
            full
            height={54}
            label={BUTTON[test.step]}
            disabled={test.step !== "ready" || !permission.hasPermission}
            onPress={() => void test.readPack(kind, zoom)}
          />
          {problem ? <Txt color={C.danger}>{problem}</Txt> : null}
          {last ? (
            <>
              <PackReadings pack={last} number={test.packs.length} />
              <PillButton full label="Delete this pack" bg={C.fill} color={C.text} onPress={test.removeLast} />
              <PillButton full label="Share the results file" onPress={() => void test.shareReport()} />
              <Note>
                The file holds your pack photos and the text read from them. It stays on this phone
                until you share it.
              </Note>
            </>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
