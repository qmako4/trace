// White elevated card surface. Pass onPress to get the press-scale motion.

import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { PressableScale } from "./PressableScale";
import { elevation } from "./elevation";

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  // Wrapper style (margins / flex) applied outside the card surface.
  outerStyle?: StyleProp<ViewStyle>;
  raised?: boolean;
}

export function Card({ children, className, style, onPress, outerStyle, raised }: CardProps) {
  const surface = (
    <View
      className={`bg-white rounded-card ${className ?? ""}`}
      style={[raised ? elevation.raised : elevation.card, style]}
    >
      {children}
    </View>
  );
  if (!onPress) return outerStyle ? <View style={outerStyle}>{surface}</View> : surface;
  return (
    <PressableScale onPress={onPress} style={outerStyle}>
      {surface}
    </PressableScale>
  );
}
