// SF-Symbol-style stroke icons.
// 2px stroke, round caps, no fill. Sized via the `size` prop in pt.
// Colour comes from the `color` prop (matches NativeWind text colours).

import { memo } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Svg, { Circle, Line, Path, Polyline, Rect } from "react-native-svg";

export type IconName =
  | "location"
  | "chevron-down"
  | "chevron-right"
  | "arrow-right"
  | "check"
  | "cloud"
  | "drop"
  | "leaf"
  | "cow"
  | "bookmark"
  | "bookmark-fill"
  | "scan"
  | "house"
  | "map"
  | "user"
  | "search"
  | "close"
  | "info"
  | "warning"
  | "share"
  | "ellipsis"
  | "plus"
  | "minus"
  | "locate"
  | "bolt"
  | "flame"
  | "camera"
  | "sun"
  | "bottle"
  | "milk"
  | "heart"
  | "heart-fill"
  | "flag"
  | "chevron-left"
  | "sugar"
  | "salt"
  | "factory"
  | "food"
  | "additive"
  | "fibre";

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
}

function IconImpl({ name, size = 22, color = "#000", strokeWidth = 1.8, style }: IconProps) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none" as const,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={style}>
      {render(name, common, color)}
    </Svg>
  );
}

type CommonProps = {
  stroke: string;
  strokeWidth: number;
  strokeLinecap: "round";
  strokeLinejoin: "round";
  fill: "none";
};

function render(name: IconName, p: CommonProps, color: string) {
  switch (name) {
    case "sugar":
      return (
        <>
          <Path d="M12 4l7 4v8l-7 4-7-4V8z" {...p} />
          <Path d="M5 8l7 4 7-4M12 12v8" {...p} />
        </>
      );
    case "salt":
      return (
        <>
          <Path d="M9 8h6l2 12H7z" {...p} />
          <Path d="M9 8V6a3 3 0 0 1 6 0v2" {...p} />
        </>
      );
    case "factory":
      return (
        <>
          <Path d="M4 20V10l5 3.5V10l5 3.5V6h5v14z" {...p} />
          <Path d="M8 17h.01M12 17h.01M16 17h.01" {...p} />
        </>
      );
    case "food":
      return (
        <>
          <Path d="M7 4v6a2 2 0 0 0 4 0V4M9 12v8M9 4v5" {...p} />
          <Path d="M16 20v-6h-2V8c0-2 1-4 2-4z" {...p} />
        </>
      );
    case "additive":
      return (
        <>
          <Path d="M10 4v5.5l-5 8A1.7 1.7 0 0 0 6.5 20h11a1.7 1.7 0 0 0 1.5-2.5l-5-8V4" {...p} />
          <Path d="M8.5 4h7M7.8 14h8.4" {...p} />
        </>
      );
    case "fibre":
      return (
        <>
          <Path d="M12 20V9" {...p} />
          <Path d="M12 9c-2-1-2-4 0-6 2 2 2 5 0 6zM12 14c-3 0-5-1.5-5-4.5 3 0 5 1.5 5 4.5zM12 14c3 0 5-1.5 5-4.5-3 0-5 1.5-5 4.5z" {...p} />
        </>
      );
    case "location":
      return (
        <>
          <Path d="M12 21s6.8-5.7 6.8-11A6.8 6.8 0 0 0 5.2 10C5.2 15.3 12 21 12 21z" {...p} />
          <Circle cx="12" cy="10" r="2.5" {...p} />
        </>
      );
    case "chevron-down":
      return <Polyline points="6 9 12 15 18 9" {...p} />;
    case "chevron-right":
      return <Polyline points="9 18 15 12 9 6" {...p} />;
    case "arrow-right":
      return (
        <>
          <Line x1="5" y1="12" x2="19" y2="12" {...p} />
          <Polyline points="12 5 19 12 12 19" {...p} />
        </>
      );
    case "check":
      return <Polyline points="20 6 9 17 4 12" {...p} strokeWidth={p.strokeWidth + 0.6} />;
    case "cloud":
      return (
        <Path
          d="M7 17a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.5A4 4 0 0 1 18 17z"
          {...p}
        />
      );
    case "drop":
      return <Path d="M12 3.5s6.5 6.7 6.5 11a6.5 6.5 0 0 1-13 0c0-4.3 6.5-11 6.5-11z" {...p} />;
    case "leaf":
      return (
        <>
          <Path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z" {...p} />
          <Line x1="5" y1="19" x2="14" y2="10" {...p} />
        </>
      );
    case "cow":
      return (
        <>
          <Path d="M4 14a8 8 0 0 1 16 0v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" {...p} />
          <Path d="M4 14c-1 0-2-1-2-3s1-3 2-3" {...p} />
          <Path d="M20 14c1 0 2-1 2-3s-1-3-2-3" {...p} />
          <Circle cx="9" cy="13" r="0.8" fill={color} stroke="none" />
          <Circle cx="15" cy="13" r="0.8" fill={color} stroke="none" />
          <Path d="M10 18h4" {...p} />
        </>
      );
    case "bookmark":
      return <Path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" {...p} />;
    case "bookmark-fill":
      return (
        <Path
          d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
          fill={color}
          stroke={color}
          strokeWidth={p.strokeWidth}
          strokeLinejoin="round"
        />
      );
    case "scan":
      return <Path d="M4 8.5V6a2 2 0 0 1 2-2h2.5M15.5 4H18a2 2 0 0 1 2 2v2.5M20 15.5V18a2 2 0 0 1-2 2h-2.5M8.5 20H6a2 2 0 0 1-2-2v-2.5M8 9v6M11 9v6M13.5 9v6M16 9v6" {...p} />;
    case "house":
      return <Path d="M4 11.2 12 4l8 7.2V19a1.6 1.6 0 0 1-1.6 1.6H15v-5.4a3 3 0 0 0-6 0v5.4H5.6A1.6 1.6 0 0 1 4 19z" {...p} />;
    case "map":
      return (
        <>
          <Path d="M12 21s6.8-5.7 6.8-11A6.8 6.8 0 0 0 5.2 10C5.2 15.3 12 21 12 21z" {...p} />
          <Circle cx="12" cy="10" r="2.5" {...p} />
        </>
      );
    case "user":
      return (
        <>
          <Path d="M5 18.2c0-2.3 3-3.7 7-3.7s7 1.4 7 3.7-2 2.3-7 2.3-7 0-7-2.3z" {...p} />
          <Circle cx="12" cy="8" r="3.8" {...p} />
        </>
      );
    case "search":
      return (
        <>
          <Circle cx="11" cy="11" r="7" {...p} />
          <Line x1="16.5" y1="16.5" x2="21" y2="21" {...p} />
        </>
      );
    case "close":
      return (
        <>
          <Line x1="6" y1="6" x2="18" y2="18" {...p} />
          <Line x1="18" y1="6" x2="6" y2="18" {...p} />
        </>
      );
    case "info":
      return (
        <>
          <Circle cx="12" cy="12" r="9" {...p} />
          <Line x1="12" y1="11" x2="12" y2="16" {...p} />
          <Circle cx="12" cy="8" r="0.6" fill={color} stroke={color} />
        </>
      );
    case "warning":
      return (
        <>
          <Path d="M12 4l10 17H2z" {...p} />
          <Line x1="12" y1="10" x2="12" y2="15" {...p} />
          <Circle cx="12" cy="18" r="0.6" fill={color} stroke={color} />
        </>
      );
    case "share":
      return (
        <>
          <Path d="M12 16V4" {...p} />
          <Polyline points="7 9 12 4 17 9" {...p} />
          <Path d="M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" {...p} />
        </>
      );
    case "ellipsis":
      return (
        <>
          <Circle cx="5" cy="12" r="1.2" fill={color} stroke="none" />
          <Circle cx="12" cy="12" r="1.2" fill={color} stroke="none" />
          <Circle cx="19" cy="12" r="1.2" fill={color} stroke="none" />
        </>
      );
    case "plus":
      return (
        <>
          <Line x1="12" y1="5" x2="12" y2="19" {...p} />
          <Line x1="5" y1="12" x2="19" y2="12" {...p} />
        </>
      );
    case "minus":
      return <Line x1="5" y1="12" x2="19" y2="12" {...p} />;
    case "locate":
      return (
        <>
          <Circle cx="12" cy="12" r="7" {...p} />
          <Circle cx="12" cy="12" r="2" fill={color} stroke="none" />
          <Line x1="12" y1="2" x2="12" y2="5" {...p} />
          <Line x1="12" y1="19" x2="12" y2="22" {...p} />
          <Line x1="2" y1="12" x2="5" y2="12" {...p} />
          <Line x1="19" y1="12" x2="22" y2="12" {...p} />
        </>
      );
    case "camera":
      return (
        <>
          <Path d="M4 9a2 2 0 0 1 2-2h2l1.5-2.2h5L16 7h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" {...p} />
          <Circle cx="12" cy="12.8" r="3.3" {...p} />
        </>
      );
    case "flame":
      return <Path d="M12 21c4 0 6.8-2.7 6.8-6.5 0-3-1.8-5-3.3-6.8-.4 1.3-1 2-2 2.5.2-2.9-.8-5.2-3-7.2.1 3.2-1.3 4.8-2.9 6.5-1.3 1.4-2.4 2.8-2.4 5C5.2 18.3 8 21 12 21z" {...p} />;
    case "bolt":
      return <Path d="M13 2 4 14h6l-1 8 9-12h-6z" {...p} fill={color} />;
    case "sun":
      return (
        <>
          <Circle cx="12" cy="12" r="4" {...p} />
          <Line x1="12" y1="2" x2="12" y2="5" {...p} />
          <Line x1="12" y1="19" x2="12" y2="22" {...p} />
          <Line x1="2" y1="12" x2="5" y2="12" {...p} />
          <Line x1="19" y1="12" x2="22" y2="12" {...p} />
          <Line x1="4.5" y1="4.5" x2="6.5" y2="6.5" {...p} />
          <Line x1="17.5" y1="4.5" x2="15.5" y2="6.5" {...p} />
          <Line x1="4.5" y1="19.5" x2="6.5" y2="17.5" {...p} />
          <Line x1="17.5" y1="19.5" x2="15.5" y2="17.5" {...p} />
        </>
      );
    case "bottle":
      return <Path d="M10 3h4M10.3 3v3.2C8.6 7.3 8 8.5 8 10v9a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-9c0-1.5-.6-2.7-2.3-3.8V3M8 11.5h8M8 16.5h8" {...p} />;
    case "milk":
      return <Path d="M9.5 3.5h5M10 3.5v3.7L7.5 11v7.5a2 2 0 0 0 2 2h5a2 2 0 0 0 2-2V11L14 7.2V3.5M7.5 13.5h9" {...p} />;
    case "heart":
      return <Path d="M12 20S4 15.2 4 9.4A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 8 2.2C20 15.2 12 20 12 20z" {...p} />;
    case "heart-fill":
      return <Path d="M12 20S4 15.2 4 9.4A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 8 2.2C20 15.2 12 20 12 20z" {...p} fill={color} />;
    case "flag":
      return <Path d="M6 21V4M6 5h11l-2.5 4L17 13H6" {...p} />;
    case "chevron-left":
      return <Path d="m14.5 5-7 7 7 7" {...p} />;
    default:
      return <Rect x="2" y="2" width="20" height="20" {...p} />;
  }
}

export const Icon = memo(IconImpl);
