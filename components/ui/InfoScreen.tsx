// Plain text page used for Data sources, Scoring methodology and
// Privacy. Sections are a heading plus paragraphs, with optional links.

import { Linking, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { AppText } from "./Text";
import { Icon } from "./Icon";

export interface InfoSection {
  heading: string;
  paragraphs: string[];
  links?: Array<{ label: string; url: string }>;
}

export function InfoScreen({
  title,
  intro,
  sections,
}: {
  title: string;
  intro?: string;
  sections: InfoSection[];
}) {
  const router = useRouter();
  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-row items-center px-4 pt-2" style={{ gap: 8 }}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          className="bg-grey6 rounded-full items-center justify-center"
          style={{ width: 36, height: 36 }}
        >
          <Icon name="close" size={16} color="#000" strokeWidth={2} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 60 }}>
        <AppText variant="largeTitle" style={{ marginTop: 8 }}>
          {title}
        </AppText>
        {intro ? (
          <AppText className="text-body text-text-2" style={{ marginTop: 8 }}>
            {intro}
          </AppText>
        ) : null}
        {sections.map((s) => (
          <View key={s.heading} style={{ marginTop: 22, gap: 6 }}>
            <AppText className="text-headline font-sans-semibold text-text-1">{s.heading}</AppText>
            {s.paragraphs.map((p, i) => (
              <AppText key={i} className="text-sub text-text-2">
                {p}
              </AppText>
            ))}
            {s.links?.map((l) => (
              <Pressable
                key={l.url}
                onPress={() => Linking.openURL(l.url)}
                accessibilityRole="link"
              >
                <AppText className="text-sub text-action">{l.label}</AppText>
              </Pressable>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
