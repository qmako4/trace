// Root redirect. Trace is guest-first: everyone lands on Home straight
// away, signed in or not. Account-only features ask for sign-in at the
// moment they're used (see hooks/useRequireAccount).

import Constants from "expo-constants";
import { Redirect } from "expo-router";
import { useAuth } from "@/store/auth";

export default function Index() {
  const initialized = useAuth((s) => s.initialized);
  // Set by app.config.js in the separate camera test build.
  if (Constants.expoConfig?.extra?.cameraTest) return <Redirect href="/camera-test" />;
  if (!initialized) return null;
  return <Redirect href="/(tabs)/trace" />;
}
