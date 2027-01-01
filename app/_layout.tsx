import "react-native-url-polyfill/auto";
import "@/global.css";

import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Stack, SplashScreen } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  useFonts,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from "@expo-google-fonts/manrope";
import { SourceSerif4_500Medium_Italic } from "@expo-google-fonts/source-serif-4";
import { useSessionListener } from "@/hooks/useSession";
import { AccountPromptSheet } from "@/components/ui/AccountPromptSheet";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    SourceSerif4_500Medium_Italic,
  });

  useSessionListener();

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(onboarding)" />
            <Stack.Screen name="(auth)" options={{ presentation: "modal" }} />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="producer/[id]" options={{ animation: "slide_from_right" }} />
            {/* Pushed, not modal: iOS cannot open the account sheet on top of a modal screen. */}
            <Stack.Screen name="scan-result" />
            <Stack.Screen name="scans" />
            <Stack.Screen name="add-ingredients" />
            <Stack.Screen name="scan-ingredients" />
            {/* Not modal either: switching it to Product can open a scan result. */}
            <Stack.Screen name="photo-scan" options={{ animation: "slide_from_bottom" }} />
            <Stack.Screen name="air-quality" options={{ presentation: "modal" }} />
            <Stack.Screen name="water-quality" options={{ presentation: "modal" }} />
            <Stack.Screen name="uv-detail" options={{ presentation: "modal" }} />
            <Stack.Screen name="location-picker" options={{ presentation: "modal" }} />
            <Stack.Screen name="targets" />
            <Stack.Screen name="photo-result" />
            <Stack.Screen name="beach-quality" options={{ presentation: "modal" }} />
          </Stack>
          <AccountPromptSheet />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
