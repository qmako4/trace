import { useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { HowSheet } from "@/components/scan/ScoreCard";
import { Icon } from "@/components/ui/Icon";
import {
  cardStyle,
  Chip,
  deepCardStyle,
  Heading,
  PillButton,
  Press,
  RoundButton,
  Title,
  Txt,
} from "@/components/ui/kit";
import { useTabBarSpace } from "@/components/ui/TabBar";
import { C, GUTTER } from "@/components/ui/theme";
import { useDailyTargets, useSaveTargets } from "@/hooks/useDailyTargets";
import { useSavedProducts } from "@/hooks/useSavedProducts";
import { isDemoMode } from "@/services/demoMode";
import { FLAG_OPTIONS } from "@/services/ingredients";
import { supabase } from "@/services/supabase";
import { useAccountGate } from "@/store/accountGate";
import { useAuth } from "@/store/auth";
import { useDeviceData } from "@/store/deviceData";
import { useToast } from "@/store/toast";

const GOAL_STEP = 50;
const GOAL_MIN = 1000;
const GOAL_MAX = 5000;

export default function Profile() {
  const router = useRouter();
  const bottom = useTabBarSpace();
  const user = useAuth((s) => s.user);
  const setSession = useAuth((s) => s.setSession);
  const openAccount = useAccountGate((s) => s.open);
  const flags = useDeviceData((s) => s.flags);
  const toggleFlag = useDeviceData((s) => s.toggleFlag);
  const { saved } = useSavedProducts();
  const { kcal: goal } = useDailyTargets();
  const saveTargets = useSaveTargets();
  const show = useToast((s) => s.show);
  const [how, setHow] = useState(false);

  function changeGoal(by: number) {
    const kcal = Math.max(GOAL_MIN, Math.min(GOAL_MAX, goal + by));
    saveTargets.mutate({ kcal }, { onError: () => show("Couldn’t save your goal") });
  }

  async function signOut() {
    if (isDemoMode) setSession(null);
    else await supabase.auth.signOut();
    router.navigate("/(tabs)/trace");
  }

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 6,
          paddingHorizontal: GUTTER,
          paddingBottom: bottom + 28,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: C.fill,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="user" size={30} color={C.text} strokeWidth={1.6} />
          </View>
          <View style={{ flex: 1 }}>
            <Title>{user ? "Your account" : "Guest"}</Title>
            <Txt size={15} color={C.muted} numberOfLines={1}>
              {user ? user.email : "No account needed"}
            </Txt>
          </View>
        </View>

        {user ? null : (
          <View
            style={[deepCardStyle, { marginTop: 20, paddingVertical: 20, paddingHorizontal: 22 }]}
          >
            <Txt
              size={21}
              weight={600}
              leading={1.2}
              tracking={-0.03}
              color={C.white}
              accessibilityRole="header"
            >
              Keep your scans on every phone
            </Txt>
            <Txt size={15} color={C.white} style={{ marginTop: 6, marginBottom: 14 }}>
              An account is free. You can keep using Trace without one.
            </Txt>
            <PillButton
              label="Create free account"
              bg={C.white}
              color={C.deep}
              onPress={() => openAccount()}
            />
          </View>
        )}

        <View style={{ marginTop: 26 }}>
          <Heading>Flag these for me</Heading>
          <Txt size={14} color={C.muted}>
            We’ll tell you when a product lists them. Always check the pack too.
          </Txt>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
          {FLAG_OPTIONS.map((f) => (
            <Chip key={f} label={f} on={flags.includes(f)} onPress={() => toggleFlag(f)} />
          ))}
        </View>

        <View style={[cardStyle, { marginTop: 24, paddingVertical: 4, paddingHorizontal: 18 }]}>
          <View style={[rowStyle, { borderBottomWidth: 1 }]}>
            <Press
              onPress={() => router.push("/targets")}
              accessibilityLabel={`Daily goal, ${goal} kcal. Edit goal, protein, carbs and fat`}
              style={{ flex: 1 }}
            >
              <Txt weight={600}>Daily goal</Txt>
              <Txt size={14} color={C.muted}>
                {goal.toLocaleString("en-GB")} kcal
              </Txt>
            </Press>
            <RoundButton
              icon="minus"
              label="Lower goal"
              size={44}
              iconSize={20}
              disabled={goal <= GOAL_MIN}
              onPress={() => changeGoal(-GOAL_STEP)}
            />
            <RoundButton
              icon="plus"
              label="Raise goal"
              size={44}
              iconSize={20}
              disabled={goal >= GOAL_MAX}
              onPress={() => changeGoal(GOAL_STEP)}
            />
          </View>
          <LinkRow
            label="Saved products"
            value={String(saved.length)}
            divider
            onPress={() => router.navigate("/(tabs)/saved")}
          />
          <LinkRow label="How scores work" onPress={() => setHow(true)} divider={!!user} />
          {user ? <LinkRow label="Sign out" onPress={() => void signOut()} /> : null}
        </View>
      </ScrollView>
      <HowSheet visible={how} onClose={() => setHow(false)} />
    </SafeAreaView>
  );
}

const rowStyle = {
  minHeight: 56,
  paddingVertical: 12,
  flexDirection: "row",
  alignItems: "center",
  gap: 14,
  borderBottomColor: C.line,
} as const;

interface LinkRowProps {
  label: string;
  value?: string;
  divider?: boolean;
  onPress: () => void;
}

function LinkRow({ label, value, divider, onPress }: LinkRowProps) {
  return (
    <Press onPress={onPress} style={[rowStyle, { borderBottomWidth: divider ? 1 : 0 }]}>
      <Txt weight={600} style={{ flex: 1 }}>
        {label}
      </Txt>
      {value ? (
        <Txt size={15} color={C.muted}>
          {value}
        </Txt>
      ) : null}
      <Icon name="chevron-right" size={18} color={C.text} strokeWidth={2} />
    </Press>
  );
}
