import { View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { AppText } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";

interface CheckAnotherPlaceProps {
  onPress?: () => void;
}

export function CheckAnotherPlace({ onPress }: CheckAnotherPlaceProps) {
  return (
    <Card
      onPress={onPress}
      outerStyle={{ marginHorizontal: 16 }}
      className="flex-row items-center justify-between px-4"
      style={{ height: 56 }}
    >
      <View className="flex-row items-center" style={{ gap: 10 }}>
        <Icon name="location" size={18} color="#007aff" strokeWidth={2} />
        <AppText className="text-body font-sans-semibold text-action">Check another place</AppText>
      </View>
      <Icon name="chevron-right" size={14} color="rgba(60,60,67,0.3)" strokeWidth={2.4} />
    </Card>
  );
}
