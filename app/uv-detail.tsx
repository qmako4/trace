// UV + weather detail screen. Hero ring shows current UV; cards
// surface temperature, peak time, NHS sun-safety advice (linked), and
// an urgent banner for very-high / extreme UV.

import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, Stack } from "expo-router";
import { useWeather } from "@/hooks/useWeather";
import { useLocation } from "@/store/location";
import { Ring } from "@/components/ui/Ring";
import { Icon, type IconName } from "@/components/ui/Icon";
import { AppText } from "@/components/ui/Text";
import { Pill } from "@/components/ui/Pill";
import { SourceNote, SOURCES } from "@/components/ui/SourceNote";
import type { UVBand, WeatherResult } from "@/types";

const BAND_COPY: Record<
  UVBand,
  { title: string; subtitle: string; colour: string; band: "good" | "warn" | "bad" }
> = {
  low: {
    title: "Low UV.",
    subtitle: "No protection needed for most people. You can safely stay outside.",
    colour: "#34c759",
    band: "good",
  },
  moderate: {
    title: "Moderate UV.",
    subtitle: "Protection needed. The NHS suggests considering sun protection at UV 3 or higher.",
    colour: "#ffcc00",
    band: "warn",
  },
  high: {
    title: "High UV.",
    subtitle: "Protection needed. Seek shade around midday, cover up and use SPF 30+.",
    colour: "#ff9500",
    band: "warn",
  },
  very_high: {
    title: "Very high UV.",
    subtitle: "Extra protection needed. Spend the middle of the day in shade and cover up.",
    colour: "#ff3b30",
    band: "bad",
  },
  extreme: {
    title: "Extreme UV.",
    subtitle: "Extra protection needed. Avoid the sun in the middle of the day if you can.",
    colour: "#af52de",
    band: "bad",
  },
};

function urgentTip(band: UVBand): { title: string; body: string; urgency: "warn" | "bad" } | null {
  if (band === "very_high") {
    return {
      title: "Cover up at midday",
      body: "The NHS advises spending time in the shade between 11am and 3pm, covering up and using at least SPF 30.",
      urgency: "warn",
    };
  }
  if (band === "extreme") {
    return {
      title: "Stay indoors at midday",
      body: "Extra protection is needed at this level. Stay in shade around midday, cover up with clothing, a hat and sunglasses, and use at least SPF 30.",
      urgency: "bad",
    };
  }
  return null;
}

export default function UvDetail() {
  const router = useRouter();
  const weather = useWeather();
  const city = useLocation((s) => s.city);
  const region = useLocation((s) => s.region);

  return (
    <View className="flex-1 bg-white">
      <Stack.Screen options={{ presentation: "modal", headerShown: false }} />

      <SafeAreaView edges={["top"]} style={{ pointerEvents: "box-none" }}>
        <View className="flex-row items-center justify-between px-5 pt-3">
          <Pressable
            onPress={() => router.back()}
            className="bg-grey6 rounded-full items-center justify-center"
            style={{ width: 36, height: 36 }}
          >
            <Icon name="close" size={16} color="#000" strokeWidth={2.2} />
          </Pressable>
          <AppText className="font-mono text-text-2" style={{ fontSize: 10, letterSpacing: 0.6 }}>
            SUN · WEATHER
          </AppText>
          <View style={{ width: 36 }} />
        </View>
      </SafeAreaView>

      {!weather.data ? (
        <View className="flex-1 items-center justify-center">
          <AppText className="text-sub text-text-2">
            {weather.isLoading ? "Loading…" : "No weather data available."}
          </AppText>
        </View>
      ) : (
        <UvBody data={weather.data} city={city} region={region} />
      )}
    </View>
  );
}

function UvBody({
  data,
  city,
  region,
}: {
  data: WeatherResult;
  city: string | null;
  region: string | null;
}) {
  const copy = BAND_COPY[data.uvBand];
  const ringValue = Math.min(100, (data.uv / 11) * 100);
  const urgent = urgentTip(data.uvBand);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
      <View className="px-5 pt-2">
        <AppText
          className="font-sans-semibold uppercase"
          style={{ fontSize: 13, letterSpacing: 0.8, color: copy.colour }}
        >
          Sun strength
        </AppText>
        <AppText variant="largeTitle" style={{ marginTop: 4 }}>
          {copy.title}
        </AppText>
        <AppText className="text-sub text-text-2" style={{ marginTop: 8 }}>
          {copy.subtitle}
        </AppText>
      </View>

      <View className="items-center" style={{ paddingVertical: 16 }}>
        <Ring size={240} stroke={14} value={ringValue} color={copy.colour}>
          <View className="items-center">
            <AppText
              className="text-text-1 font-sans-bold"
              style={{ fontSize: 84, letterSpacing: -2.4, lineHeight: 84 }}
            >
              {Math.round(data.uv)}
            </AppText>
            <AppText
              className="font-sans-semibold uppercase text-text-2"
              style={{ fontSize: 11, letterSpacing: 0.8, marginTop: 4 }}
            >
              UV INDEX
            </AppText>
          </View>
        </Ring>
        <View className="flex-row items-center" style={{ gap: 8, marginTop: 10 }}>
          <Pill
            label={`Peak ${Math.round(data.uvMaxToday)} at ${data.uvPeakHour}:00`}
            variant={copy.band}
          />
        </View>
      </View>

      <View className="px-5">
        <AppText className="text-headline font-sans-semibold text-text-1">
          {city ?? "—"}
          {region ? ` · ${region}` : ""}
        </AppText>
        <AppText
          className="font-mono text-text-2"
          style={{ fontSize: 11, letterSpacing: 0.6, marginTop: 4 }}
        >
          SOURCE · OPEN-METEO
        </AppText>
      </View>

      <SectionLabel text="WEATHER NOW" />
      <View className="px-4">
        <View className="bg-grey6 rounded-card px-4 py-3" style={{ gap: 10 }}>
          <WeatherStat
            label="Temperature"
            value={`${Math.round(data.tempC)}°C`}
            sub={`Feels like ${Math.round(data.feelsLikeC)}°C`}
          />
          <Separator />
          <WeatherStat label="Sky" value={data.conditionLabel} sub={null} />
          <Separator />
          <WeatherStat label="Humidity" value={`${Math.round(data.humidity)}%`} sub={null} />
          <Separator />
          <WeatherStat label="Wind" value={`${Math.round(data.windKph)} km/h`} sub={null} />
        </View>
      </View>

      <SectionLabel text="NHS SUN SAFETY ADVICE" />
      <View className="px-4" style={{ gap: 8 }}>
        {urgent ? <UrgentTip {...urgent} /> : null}
        <SunTip
          iconName="house"
          iconColor="#34c759"
          title="Spend time in the shade from 11am to 3pm"
          body="That's when the sun is strongest in the UK, from March to October."
        />
        <SunTip
          iconName="user"
          iconColor="#34c759"
          title="Cover up with clothing and sunglasses"
          body="A wide-brimmed hat, a long-sleeved top and sunglasses with wraparound lenses or wide arms."
        />
        <SunTip
          iconName="drop"
          iconColor="#007aff"
          title="Use at least SPF 30 and 4-star UVA"
          body="Use enough, and reapply often: after swimming, towel drying or sweating, and every 2 hours."
        />
        <SunTip
          iconName="info"
          iconColor="#ff9500"
          title="Take extra care with children"
          body="Keep babies under 6 months out of direct strong sunlight."
        />
      </View>
      <SourceNote sources={[SOURCES.nhsSun, SOURCES.epaUvIndex]} />
    </ScrollView>
  );
}

function WeatherStat({ label, value, sub }: { label: string; value: string; sub: string | null }) {
  return (
    <View className="flex-row items-center justify-between">
      <AppText className="text-sub text-text-2">{label}</AppText>
      <View className="items-end">
        <AppText className="text-sub font-sans-semibold text-text-1">{value}</AppText>
        {sub ? (
          <AppText className="font-mono text-text-3" style={{ fontSize: 10, letterSpacing: 0.4 }}>
            {sub}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

function Separator() {
  return <View className="bg-divider" style={{ height: 1 }} />;
}

function SectionLabel({ text }: { text: string }) {
  return (
    <AppText
      className="font-sans-semibold text-text-2"
      style={{
        fontSize: 13,
        letterSpacing: 0.8,
        paddingHorizontal: 20,
        paddingTop: 22,
        paddingBottom: 10,
      }}
    >
      {text}
    </AppText>
  );
}

interface SunTipProps {
  iconName: IconName;
  iconColor: string;
  title: string;
  body: string;
}

function SunTip({ iconName, iconColor, title, body }: SunTipProps) {
  return (
    <View className="bg-grey6 rounded-card px-4 py-3">
      <View className="flex-row items-start" style={{ gap: 12 }}>
        <View
          className="bg-white rounded-full items-center justify-center"
          style={{ width: 34, height: 34 }}
        >
          <Icon name={iconName} size={18} color={iconColor} strokeWidth={1.8} />
        </View>
        <View className="flex-1 min-w-0">
          <AppText className="text-sub font-sans-semibold text-text-1">{title}</AppText>
          <AppText className="text-caption text-text-2" style={{ marginTop: 4 }}>
            {body}
          </AppText>
        </View>
      </View>
    </View>
  );
}

function UrgentTip({
  title,
  body,
  urgency,
}: {
  title: string;
  body: string;
  urgency: "warn" | "bad";
}) {
  const bg = urgency === "bad" ? "rgba(255,59,48,0.08)" : "rgba(255,149,0,0.10)";
  const colour = urgency === "bad" ? "#ff3b30" : "#ff9500";
  return (
    <View className="rounded-card px-4 py-3" style={{ backgroundColor: bg }}>
      <View className="flex-row items-start" style={{ gap: 12 }}>
        <View
          className="rounded-full items-center justify-center"
          style={{ width: 34, height: 34, backgroundColor: "#fff" }}
        >
          <Icon name="warning" size={18} color={colour} strokeWidth={2} />
        </View>
        <View className="flex-1 min-w-0">
          <AppText className="text-sub font-sans-semibold" style={{ color: colour }}>
            {title}
          </AppText>
          <AppText className="text-caption text-text-1" style={{ marginTop: 4 }}>
            {body}
          </AppText>
        </View>
      </View>
    </View>
  );
}
