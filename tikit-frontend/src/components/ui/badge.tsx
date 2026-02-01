import { View, Text, StyleSheet } from "react-native";

function Badge({
  style,
  variant = "default",
  children,
  ...props
}: { style?: any; variant?: string; children?: React.ReactNode; [key: string]: any }) {
  return (
    <View style={[styles.badge, styles[variant], style]} {...props}>
      <Text style={styles.badgeText}>{children}</Text>
    </View>
  );
}

const styles: { [key: string]: any } = StyleSheet.create({
  badge: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 14,
    fontWeight: "500",
  },
  default: {
    backgroundColor: "#e0e0e0",
  },
  secondary: {
    backgroundColor: "#c0c0c0",
  },
  destructive: {
    backgroundColor: "#ff0000",
  },
  outline: {
    borderWidth: 1,
    borderColor: "#000000",
  },
});

export { Badge };
