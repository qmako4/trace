// Building blocks for the approved design. Text scales with the iOS text
// size setting, so containers use minHeight rather than fixed heights.

import { useState, type ReactNode } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, type IconName } from "./Icon";
import { C, FONT, scoreLevel } from "./theme";

interface TxtProps extends TextProps {
  size?: number;
  weight?: keyof typeof FONT;
  color?: string;
  leading?: number; // line height as a multiple of size
  tracking?: number; // letter spacing in em
}

export function Txt({
  size = 16,
  weight = 500,
  color = C.text,
  leading = 1.4,
  tracking = 0,
  style,
  ...rest
}: TxtProps) {
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: FONT[weight],
          fontSize: size,
          lineHeight: Math.round(size * leading),
          letterSpacing: size * tracking,
          color,
        },
        style,
      ]}
    />
  );
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <Txt size={24} weight={600} leading={1.2} tracking={-0.03} accessibilityRole="header">
      {children}
    </Txt>
  );
}

export function Heading({ children, size = 18 }: { children: ReactNode; size?: number }) {
  return (
    <Txt size={size} weight={600} leading={1.3} tracking={-0.02} accessibilityRole="header">
      {children}
    </Txt>
  );
}

export function Note({ children, style }: { children: ReactNode; style?: TextProps["style"] }) {
  return (
    <Txt size={13} leading={1.5} color={C.muted} style={style}>
      {children}
    </Txt>
  );
}

export const cardStyle: ViewStyle = {
  backgroundColor: C.white,
  borderWidth: 1,
  borderColor: C.line,
  borderRadius: 22,
};

export const deepCardStyle: ViewStyle = {
  backgroundColor: C.deep,
  borderRadius: 26,
  overflow: "hidden",
};

interface PressProps extends Omit<PressableProps, "style" | "children"> {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  pressedOpacity?: number;
}

// Use this instead of Pressable with a function as its style. NativeWind
// drops function styles on iPhone, which leaves the button with no style at all.
export function Press({
  children,
  style,
  pressedOpacity = 0.6,
  onPressIn,
  onPressOut,
  ...rest
}: PressProps) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      onPressIn={(e) => {
        setPressed(true);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        onPressOut?.(e);
      }}
      style={[style, pressed && !rest.disabled ? { opacity: pressedOpacity } : null]}
    >
      {children}
    </Pressable>
  );
}

interface RoundButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  size?: number;
  iconSize?: number;
  bg?: string;
  color?: string;
  disabled?: boolean;
}

// Circles smaller than 44pt still get a 44pt touch area through hitSlop.
export function RoundButton({
  icon,
  label,
  onPress,
  size = 48,
  iconSize = 24,
  bg = C.fill,
  color = C.text,
  disabled,
}: RoundButtonProps) {
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      hitSlop={Math.max(0, (44 - size) / 2)}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={icon} size={iconSize} color={color} strokeWidth={1.8} />
    </Press>
  );
}

interface PillButtonProps {
  label: string;
  onPress: () => void;
  bg?: string;
  color?: string;
  height?: number;
  full?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function PillButton({
  label,
  onPress,
  bg = C.text,
  color = C.white,
  height = 46,
  full,
  disabled,
  style,
}: PillButtonProps) {
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled: !!disabled }}
      style={[
        {
          minHeight: height,
          paddingHorizontal: 22,
          paddingVertical: 8,
          borderRadius: 999,
          backgroundColor: bg,
          alignItems: "center",
          justifyContent: "center",
          alignSelf: full ? "stretch" : "flex-start",
        },
        style,
      ]}
    >
      <Txt size={full ? 16 : 15} weight={600} color={color} style={{ textAlign: "center" }}>
        {label}
      </Txt>
    </Press>
  );
}

interface ChipProps {
  label: string;
  on: boolean;
  onPress: () => void;
  icon?: IconName;
  grow?: boolean;
  role?: "tab" | "button";
}

export function Chip({ label, on, onPress, icon, grow, role = "button" }: ChipProps) {
  const fg = on ? C.white : C.text;
  return (
    <Press
      onPress={onPress}
      accessibilityRole={role}
      accessibilityState={{ selected: on }}
      style={{
        flex: grow ? 1 : undefined,
        minHeight: grow ? 48 : 44,
        paddingHorizontal: grow ? 6 : 18,
        paddingVertical: 6,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: on ? C.text : "#e6e6e9",
        backgroundColor: on ? C.text : C.white,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
      }}
    >
      {icon ? <Icon name={icon} size={20} color={fg} strokeWidth={1.8} /> : null}
      <Txt
        size={15}
        weight={600}
        color={fg}
        numberOfLines={1}
        maxFontSizeMultiplier={grow ? 1.35 : undefined}
      >
        {label}
      </Txt>
    </Press>
  );
}

export function Bar({ pct, height }: { pct: number; height: number }) {
  const width = `${Math.max(0, Math.min(100, pct))}%` as const;
  return (
    <View
      style={{ height, borderRadius: height, backgroundColor: C.deepTrack, overflow: "hidden" }}
    >
      <View style={{ height, borderRadius: height, backgroundColor: C.deepFill, width }} />
    </View>
  );
}

export function SampleTag() {
  return (
    <View
      style={{
        minHeight: 28,
        paddingHorizontal: 12,
        borderRadius: 999,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: "#a5a5ab",
        justifyContent: "center",
      }}
    >
      <Txt size={13} weight={600} color="#5c5c61">
        Sample
      </Txt>
    </View>
  );
}

interface ScoreValue {
  score: number | null;
  partial?: number | null; // nutrition only, shown when there's no full score
}

export function ScoreDot({ score, partial }: ScoreValue) {
  const value = score ?? partial ?? null;
  return (
    <View
      style={{
        width: 9,
        height: 9,
        borderRadius: 5,
        backgroundColor: value === null ? "#c7c7cc" : scoreLevel(value).color,
      }}
    />
  );
}

export function scoreText(score: number | null, partial?: number | null): string {
  if (score === null && partial != null) return `${partial} partial`;
  return score === null ? "No score" : `${score} ${scoreLevel(score).word}`;
}

interface ExpandRowProps {
  title: string;
  subtitle?: string;
  tag?: ReactNode;
  detail: string;
  open: boolean;
  onToggle: () => void;
}

export function ExpandRow({ title, subtitle, tag, detail, open, onToggle }: ExpandRowProps) {
  return (
    <View style={{ borderBottomWidth: 1, borderBottomColor: C.line }}>
      <Press
        onPress={onToggle}
        accessibilityState={{ expanded: open }}
        style={{
          minHeight: 56,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        <View style={{ flex: 1 }}>
          <Txt weight={600}>{title}</Txt>
          {subtitle ? (
            <Txt size={14} color={C.muted}>
              {subtitle}
            </Txt>
          ) : null}
        </View>
        {tag}
        <Icon
          name="chevron-down"
          size={18}
          color={C.text}
          strokeWidth={2}
          style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}
        />
      </Press>
      {open ? (
        <Txt size={15} leading={1.5} color={C.muted} style={{ paddingBottom: 16 }}>
          {detail}
        </Txt>
      ) : null}
    </View>
  );
}

interface SheetProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function Sheet({ visible, onClose, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "flex-end" }}>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(20,20,22,0.42)",
          }}
        />
        <View
          style={{
            maxHeight: "88%",
            backgroundColor: C.white,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            overflow: "hidden",
          }}
        >
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingTop: 28,
              paddingHorizontal: GUTTER_SHEET,
              paddingBottom: Math.max(insets.bottom, 16) + 14,
            }}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const GUTTER_SHEET = 24;
