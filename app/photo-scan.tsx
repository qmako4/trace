// Meal photo. Closes as soon as the photo is taken; the analysis runs in
// the background and shows up on Home and Calories.

import { useCallback } from "react";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CameraScreen } from "@/components/scan/CameraScreen";

export default function PhotoScan() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();

  const dismiss = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/calories");
  }, [router]);

  return (
    <CameraScreen
      initialMode="meal"
      bottomSpace={bottom}
      onClose={dismiss}
      onPhotoTaken={dismiss}
    />
  );
}
