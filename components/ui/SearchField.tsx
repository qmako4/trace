import { TextInput, View } from "react-native";
import { Icon } from "./Icon";
import { C, FONT } from "./theme";

interface SearchFieldProps {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  onSubmit?: () => void;
  onFocus?: () => void;
}

export function SearchField({ value, onChange, placeholder, onSubmit, onFocus }: SearchFieldProps) {
  return (
    <View
      style={{
        minHeight: 52,
        borderRadius: 999,
        backgroundColor: C.fill,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 18,
      }}
    >
      <Icon name="search" size={21} color={C.text} strokeWidth={1.7} />
      <TextInput
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        onFocus={onFocus}
        placeholder={placeholder}
        placeholderTextColor={C.muted}
        accessibilityLabel={placeholder}
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
        style={{ flex: 1, minHeight: 52, fontFamily: FONT[500], fontSize: 16, color: C.text }}
      />
    </View>
  );
}
