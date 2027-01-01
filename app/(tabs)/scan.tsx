import { useRouter } from "expo-router";
import { CameraScreen } from "@/components/scan/CameraScreen";
import { useTabBarSpace } from "@/components/ui/TabBar";

export default function Scan() {
  const router = useRouter();
  return (
    <CameraScreen
      initialMode="product"
      bottomSpace={useTabBarSpace()}
      onClose={() => router.navigate("/(tabs)/trace")}
      // Calories shows the photo's progress and its result.
      onPhotoTaken={() => router.navigate("/(tabs)/calories")}
    />
  );
}
