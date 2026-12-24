// Shown when a guest taps something that needs an account. Mounted once
// in the root layout; driven by useAccountGate.

import { useEffect } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useAccountGate } from "@/store/accountGate";
import { useAuth } from "@/store/auth";
import { Heading, PillButton, Sheet, Txt } from "./kit";
import { C } from "./theme";

export function AccountPromptSheet() {
  const router = useRouter();
  const { visible, reason, close, dismiss, runPending } = useAccountGate();
  const signedIn = useAuth((s) => !!s.session);

  // Finish what the guest was doing once they have an account.
  useEffect(() => {
    if (signedIn) runPending();
  }, [signedIn, runPending]);

  function go(path: "/(auth)/sign-up" | "/(auth)/sign-in") {
    close();
    // Let the sheet close before pushing the auth modal.
    setTimeout(() => router.push(path), 350);
  }

  return (
    <Sheet visible={visible} onClose={dismiss}>
      <Heading size={24}>{reason ? "Save this to your account" : "Create a free account"}</Heading>
      <Txt color={C.muted} leading={1.5} style={{ marginTop: 8 }}>
        {reason
          ? `It’s free. You only need an account ${reason}. Everything else works without one.`
          : "It’s free. Scans you make while signed in are kept with your account. Everything else works without one."}
      </Txt>
      <View style={{ gap: 8, marginTop: 22 }}>
        <PillButton
          full
          height={54}
          label="Create free account"
          onPress={() => go("/(auth)/sign-up")}
        />
        <PillButton
          full
          height={52}
          label="I already have an account"
          bg={C.fill}
          color={C.text}
          onPress={() => go("/(auth)/sign-in")}
        />
        <PillButton full height={50} label="Not now" bg="transparent" color={C.text} onPress={dismiss} />
      </View>
    </Sheet>
  );
}
