import { View, Text, StyleSheet } from "react-native";

function Alert({ style, ...props }: { style?: any; [key: string]: any }) {
  return <View style={[styles.alert, style]} {...props} />;
}

function AlertTitle({ style, ...props }: { style?: any; [key: string]: any }) {
  return <Text style={[styles.alertTitle, style]} {...props} />;
}

function AlertDescription({ style, ...props }: { style?: any; [key: string]: any }) {
  return <Text style={[styles.alertDescription, style]} {...props} />;
}

const styles = StyleSheet.create({
  alert: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    backgroundColor: "#f8f9fa",
  },
  alertTitle: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 5,
  },
  alertDescription: {
    fontSize: 14,
    color: "#6c757d",
  },
});

export { Alert, AlertTitle, AlertDescription };
