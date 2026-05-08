import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme";

type Props<T extends string> = {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
};

export function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.wrap}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            style={[styles.option, selected && styles.selected]}
          >
            <Text style={[styles.text, selected && styles.selectedText]}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: "#E9EEF5",
    borderRadius: 8,
    flexDirection: "row",
    padding: 4
  },
  option: {
    alignItems: "center",
    borderRadius: 6,
    flex: 1,
    justifyContent: "center",
    minHeight: 38,
    paddingHorizontal: 6
  },
  selected: {
    backgroundColor: colors.surface
  },
  text: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700"
  },
  selectedText: {
    color: colors.ink
  }
});
