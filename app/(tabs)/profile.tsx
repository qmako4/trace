import { Linking, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { supabase } from "@/services/supabase";
import { isDemoMode } from "@/services/demoMode";
import { useAuth } from "@/store/auth";
import { usePreferences } from "@/store/preferences";
import { AppText } from "@/components/ui/Text";
import { GroupedList } from "@/components/ui/GroupedList";
import { Row } from "@/components/ui/Row";
import { Icon } from "@/components/ui/Icon";
import { GuestCallout } from "@/components/ui/GuestCallout";
import { elevation } from "@/components/ui/elevation";

export default function Profile() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const units = usePreferences((s) => s.units);
  const setUnits = usePreferences((s) => s.setUnits);

  const initial = (user?.email ?? "?").charAt(0).toUpperCase();

  const setSession = useAuth((s) => s.setSession);
  async function onSignOut() {
    if (isDemoMode) {
      setSession(null);
    } else {
      await supabase.auth.signOut();
    }
    // Stay in the app as a guest rather than bouncing to onboarding.
    router.replace("/(tabs)/trace");
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#f2f3f7]">
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View className="px-5 pt-3">
          <AppText variant="largeTitle">Profile</AppText>
        </View>

        {user ? (
          <View className="px-5 pt-6 pb-4 items-center" style={{ gap: 12 }}>
            <View
              className="rounded-full items-center justify-center"
              style={[
                { width: 88, height: 88, backgroundColor: "#34c759", borderWidth: 4, borderColor: "#fff" },
                elevation.raised,
              ]}
            >
              <AppText className="font-sans-bold" style={{ fontSize: 32, color: "#fff" }}>
                {initial}
              </AppText>
            </View>
            <AppText className="text-title-3 font-sans-semibold">{user.email}</AppText>
            <AppText className="text-caption text-text-2">Member since {memberSince(user.created_at)}</AppText>
          </View>
        ) : (
          <View style={{ paddingTop: 20, paddingBottom: 12 }}>
            <GuestCallout
              title="You're browsing as a guest"
              body="Everything here works without an account. Create one to save producers, keep your scan history and set personal targets."
            />
          </View>
        )}

        <View className="pt-2" style={{ gap: 16 }}>
          <SectionLabel text="TRACKING" />
          <GroupedList>
            <Pressable onPress={() => router.push("/(tabs)/saved")} className="active:bg-grey5">
              <Row title="Saved" subtitle="Producers and products you've kept" showChevron />
            </Pressable>
            <Pressable onPress={() => router.push("/targets")} className="active:bg-grey5">
              <Row
                title="Daily targets"
                subtitle="Calories, macros, max UPF %"
                showChevron
              />
            </Pressable>
          </GroupedList>

          <SectionLabel text="PREFERENCES" />
          <GroupedList>
            <Pressable
              onPress={() => setUnits(units === "metric" ? "imperial" : "metric")}
              className="active:bg-grey5"
            >
              <Row
                title="Units"
                subtitle={units === "metric" ? "Kilometres · °C" : "Miles · °C"}
                trailing={
                  <AppText className="text-sub text-text-2">
                    {units === "metric" ? "Metric" : "Imperial"}
                  </AppText>
                }
              />
            </Pressable>
            <Row title="Region" subtitle="United Kingdom" trailing={<AppText className="text-sub text-text-2">UK</AppText>} />
          </GroupedList>

          <SectionLabel text="ABOUT" />
          <GroupedList>
            <Pressable onPress={() => undefined}>
              <Row title="Data sources" subtitle="Where every number comes from" showChevron />
            </Pressable>
            <Pressable onPress={() => Linking.openURL("https://world.openfoodfacts.org")}>
              <Row
                title="Product data: Open Food Facts"
                subtitle="Open Database License (ODbL) · images CC BY-SA"
                showChevron
              />
            </Pressable>
            <Pressable onPress={() => undefined}>
              <Row title="Scoring methodology" subtitle="How the Trace score is calculated" showChevron />
            </Pressable>
            <Pressable onPress={() => undefined}>
              <Row title="Privacy" subtitle="What we store and what we don't" showChevron />
            </Pressable>
          </GroupedList>

          {user ? (
          <View className="px-4 pt-4">
            <Pressable
              onPress={onSignOut}
              className="bg-white rounded-card flex-row items-center justify-center py-4 active:opacity-80"
              style={[{ gap: 8 }, elevation.card]}
            >
              <Icon name="close" size={16} color="#ff3b30" strokeWidth={2} />
              <AppText className="text-headline font-sans-semibold text-alert">Sign out</AppText>
            </Pressable>
          </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionLabel({ text }: { text: string }) {
  return (
    <AppText
      className="font-sans-semibold text-text-2"
      style={{ fontSize: 13, letterSpacing: 0.8, paddingHorizontal: 20 }}
    >
      {text}
    </AppText>
  );
}

function memberSince(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}
