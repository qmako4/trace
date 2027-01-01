// Shared elevation styles. Cards sit on a soft grey app background
// (APP_BG, #f2f3f7) as white surfaces with a gentle, slightly cool shadow, so the
// screen reads in layers instead of grey-on-white.

import { Platform, StyleSheet } from "react-native";

export const APP_BG = "#f2f3f7";

export const elevation = StyleSheet.create({
  card: Platform.select({
    ios: {
      shadowColor: "#0b1a33",
      shadowOpacity: 0.07,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 6 },
    },
    default: { elevation: 2 },
  }) as object,
  raised: Platform.select({
    ios: {
      shadowColor: "#0b1a33",
      shadowOpacity: 0.12,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
    },
    default: { elevation: 6 },
  }) as object,
  soft: Platform.select({
    ios: {
      shadowColor: "#0b1a33",
      shadowOpacity: 0.05,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
    },
    default: { elevation: 1 },
  }) as object,
});
