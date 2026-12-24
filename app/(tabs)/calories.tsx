// Calories tab — everything for tracking what you eat in one place:
// today's rings, two ways to add food, and today's log. Available to
// everyone; saving the log long-term needs an account (see Profile).

import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { AppText } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TodayCard } from "@/components/today/TodayCard";
import { PendingScansBanner } from "@/components/today/PendingScansBanner";
import { RecentScans } from "@/components/history/RecentScans";
import { useScanHistory } from "@/hooks/useScan";

const enter = (i: number) => FadeInDown.delay(60 + i * 70).duration(420);

function isToday(iso: string): boolean {
  const d = new Date(iso);
  const t = new Date();
  return d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate();
}

export default function Calories() {
  const router = useRouter();
  const scans = useScanHistory(50);
  const today = (scans.data ?? []).filter((s) => isToday(s.scored_at));

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#f2f3f7]">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
        <PendingScansBanner />

        <Animated.View entering={enter(0)} style={{ paddingHorizontal: 20, paddingTop: 12 }}>
          <AppText
            className="font-sans-semibold"
            style={{ fontSize: 13, letterSpacing: 0.6, color: "#ff9500", textTransform: "uppercase" }}
          >
            Food log
          </AppText>
          <AppText variant="largeTitle" style={{ marginTop: 4 }}>
            Calories
          </AppText>
        </Animated.View>

        <Animated.View entering={enter(1)}>
          <SectionHeader title="Today" actionLabel="Edit targets" onActionPress={() => router.push("/targets")} />
          <TodayCard onPress={() => router.push("/targets")} />
        </Animated.View>

        <Animated.View entering={enter(2)}>
          <SectionHeader title="Add food" />
          <View className="flex-row px-4" style={{ gap: 12 }}>
            <AddCard
              icon="camera"
              tint="#ff9500"
              title="Snap a meal"
              body="Photo of your plate. Gives an estimate."
              onPress={() => router.push("/photo-scan")}
            />
            <AddCard
              icon="scan"
              tint="#34c759"
              title="Scan a barcode"
              body="Packaged food. Uses the label's numbers."
              onPress={() => router.push("/(tabs)/scan")}
            />
          </View>
        </Animated.View>

        <Animated.View entering={enter(3)}>
          <SectionHeader title="Eaten today" />
          {today.length > 0 ? (
            <RecentScans scans={today} />
          ) : (
            <Card outerStyle={{ marginHorizontal: 16 }} className="p-5 items-center" style={{ gap: 6 }}>
              <AppText className="text-headline font-sans-semibold text-text-1">Nothing added yet today</AppText>
              <AppText className="text-sub text-text-2 text-center">
                Snap a meal or scan a barcode and it will show up here.
              </AppText>
            </Card>
          )}
        </Animated.View>

        <AppText className="text-caption text-text-2" style={{ paddingHorizontal: 24, marginTop: 18 }}>
          Photo calories are an estimate and can be noticeably off. Barcode values come from the
          product label via Open Food Facts.
        </AppText>
      </ScrollView>
    </SafeAreaView>
  );
}

interface AddCardProps {
  icon: IconName;
  tint: string;
  title: string;
  body: string;
  onPress: () => void;
}

function AddCard({ icon, tint, title, body, onPress }: AddCardProps) {
  return (
    <Card onPress={onPress} outerStyle={{ flex: 1 }} className="p-4" style={{ minHeight: 150 }}>
      <View
        className="items-center justify-center"
        style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: tint }}
      >
        <Icon name={icon} size={22} color="#fff" strokeWidth={2} />
      </View>
      <AppText className="text-headline font-sans-semibold text-text-1" style={{ marginTop: 14 }}>
        {title}
      </AppText>
      <AppText className="text-caption text-text-2" style={{ marginTop: 4 }}>
        {body}
      </AppText>
    </Card>
  );
}
