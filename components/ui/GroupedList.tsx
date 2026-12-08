// Apple-Health-style grouped list. A white elevated rounded container with
// rows separated by a thin divider that starts after the leading icon
// (left-padded to 54px so dividers don't run under the icon).

import { type ReactNode, Children, Fragment } from "react";
import { View } from "react-native";
import { elevation } from "./elevation";

interface GroupedListProps {
  children: ReactNode;
  className?: string;
}

export function GroupedList({ children, className }: GroupedListProps) {
  const items = Children.toArray(children);
  return (
    <View className={`mx-4 bg-white rounded-card ${className ?? ""}`} style={elevation.card}>
      <View className="rounded-card overflow-hidden">
        {items.map((child, i) => (
          <Fragment key={i}>
            {i > 0 ? (
              <View style={{ height: 0.5, marginLeft: 54, backgroundColor: "rgba(60,60,67,0.16)" }} />
            ) : null}
            {child}
          </Fragment>
        ))}
      </View>
    </View>
  );
}
