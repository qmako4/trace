// Pull-up panel over the raw milk map. Drag or tap the handle to move it
// between three heights. The map behind stays usable at the lower two.

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, PanResponder, View } from "react-native";
import { Press } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";

export type SheetStop = "low" | "half" | "full";
const ORDER: SheetStop[] = ["low", "half", "full"];
const TOP_GAP = 10;

interface FarmSheetProps {
  space: number; // height of the area the sheet sits in
  lowHeight: number;
  stop: SheetStop;
  onStop: (stop: SheetStop) => void;
  header: ReactNode; // drags the sheet
  children: (hidden: number) => ReactNode; // points of the sheet below the screen
}

export function sheetHeight(stop: SheetStop, space: number, lowHeight: number): number {
  const full = Math.max(space - TOP_GAP, lowHeight);
  if (stop === "low") return lowHeight;
  return stop === "half" ? Math.min(Math.max(space * 0.62, lowHeight), full) : full;
}

export function FarmSheet({ space, lowHeight, stop, onStop, header, children }: FarmSheetProps) {
  const full = sheetHeight("full", space, lowHeight);
  const offset = full - sheetHeight(stop, space, lowHeight);
  const [y] = useState(() => new Animated.Value(offset));
  const live = useRef({ offset, full, space, lowHeight, onStop });

  useEffect(() => {
    live.current = { offset, full, space, lowHeight, onStop };
  });

  useEffect(() => {
    Animated.spring(y, {
      toValue: offset,
      useNativeDriver: true,
      bounciness: 0,
      speed: 16,
    }).start();
  }, [offset, y]);

  const pan = useMemo(() => {
    const settle = (dy: number, vy: number) => {
      const now = live.current;
      const aim = now.offset + dy + vy * 140; // a flick carries it further
      const offsets = ORDER.map((s) => now.full - sheetHeight(s, now.space, now.lowHeight));
      const nearest = offsets.reduce(
        (best, o, i) => (Math.abs(o - aim) < Math.abs(offsets[best] - aim) ? i : best),
        0,
      );
      Animated.spring(y, {
        toValue: offsets[nearest],
        velocity: vy,
        useNativeDriver: true,
        bounciness: 0,
        speed: 16,
      }).start();
      now.onStop(ORDER[nearest]);
    };
    return PanResponder.create({
      // Capture, so a drag that starts on the handle or a button still moves the sheet.
      onMoveShouldSetPanResponderCapture: (_, g) =>
        Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        const now = live.current;
        const lowest = now.full - now.lowHeight;
        y.setValue(Math.min(Math.max(now.offset + g.dy, 0), lowest));
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderRelease: (_, g) => settle(g.dy, g.vy),
      onPanResponderTerminate: (_, g) => settle(g.dy, 0),
    });
  }, [y]);

  return (
    <Animated.View
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: full,
        transform: [{ translateY: y }],
        backgroundColor: C.white,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        borderWidth: 1,
        borderBottomWidth: 0,
        borderColor: C.line,
        overflow: "hidden",
      }}
    >
      <View {...pan.panHandlers}>
        <Press
          onPress={() => onStop(stop === "low" ? "half" : "low")}
          accessibilityLabel={stop === "low" ? "Show more" : "Show more of the map"}
          hitSlop={{ top: 4, bottom: 4 }}
          style={{ height: 26, alignItems: "center", justifyContent: "center" }}
        >
          <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: "#d3d3d8" }} />
        </Press>
        {header}
      </View>
      {children(offset)}
    </Animated.View>
  );
}
