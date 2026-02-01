import { TouchableOpacity, Text, StyleSheet } from "react-native";

function Button({
  style,
  variant = "default",
  size = "default",
  children,
  ...props
}: {
  style?: any;
  variant?: string;
  size?: string;
  children?: React.ReactNode;
  [key: string]: any;
}) {
  return (
    <TouchableOpacity
      style={[styles.button, styles[variant], styles[size], style]}
      {...props}
    >
      <Text style={styles.buttonText}>{children}</Text>
    </TouchableOpacity>
  );
}

const styles: { [key: string]: any } = StyleSheet.create({
  button: {
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "500",
  },
  default: {
    backgroundColor: "#e0e0e0",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  primary: {
    backgroundColor: "#007bff",
  },
  secondary: {
    backgroundColor: "#6c757d",
  },
  success: {
    backgroundColor: "#28a745",
  },
  danger: {
    backgroundColor: "#dc3545",
  },
  warning: {
    backgroundColor: "#ffc107",
  },
  info: {
    backgroundColor: "#17a2b8",
  },
  light: {
    backgroundColor: "#f8f9fa",
  },
  dark: {
    backgroundColor: "#343a40",
  },
  icon: {
    padding: 4,
  },
});

export { Button };
