import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { Colors, Typography } from "../../theme";

type ScoreDisplayProps = {
  name: string;
  score: number;
  style?: ViewStyle;
};

export default function ScoreDisplay({
  name,
  score,
  style,
}: ScoreDisplayProps) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>

      <Text style={styles.score}>{score.toLocaleString("id-ID")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    color: Colors.text.secondary,
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.md,
    marginBottom: 8,
  },
  score: {
    color: Colors.text.primary,
    fontFamily: Typography.fontFamily.extraBold,
    fontSize: Typography.fontSize.score,
    fontVariant: ["tabular-nums"],
  },
});
