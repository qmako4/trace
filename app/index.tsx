// Root redirect. Trace is guest-first: everyone lands on Home straight
// away, signed in or not. Account-only features ask for sign-in at the
// moment they're used (see hooks/useRequireAccount).

import { Redirect } from "expo-router";
import { useAuth } from "@/store/auth";

export default function Index() {
  const initialized = useAuth((s) => s.initialized);
  if (!initialized) return null;
  return <Redirect href="/(tabs)/trace" />;
}
