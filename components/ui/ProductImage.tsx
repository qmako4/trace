import { useState } from "react";
import { Image, View } from "react-native";
import { Icon, type IconName } from "./Icon";

interface ProductImageProps {
  uri: string | null | undefined;
  width: number;
  height: number;
  label?: string;
  fit?: "contain" | "cover";
  radius?: number;
  fallback?: IconName;
}

// Product photo, or a plain icon when there isn't one or it won't load.
export function ProductImage({
  uri,
  width,
  height,
  label,
  fit = "contain",
  radius = 0,
  fallback = "scan",
}: ProductImageProps) {
  const [failedUri, setFailedUri] = useState<string | null>(null);
  if (uri && uri !== failedUri) {
    return (
      <Image
        source={{ uri }}
        accessibilityLabel={label}
        accessible={!!label}
        onError={() => setFailedUri(uri)}
        resizeMode={fit}
        style={{ width, height, borderRadius: radius }}
      />
    );
  }
  return (
    <View style={{ width, height, alignItems: "center", justifyContent: "center" }}>
      <Icon name={fallback} size={Math.min(44, height * 0.5)} color="#a5a5ab" strokeWidth={1.4} />
    </View>
  );
}
