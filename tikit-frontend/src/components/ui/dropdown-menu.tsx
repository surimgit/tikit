import * as React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

function DropdownMenu({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.dropdownMenu, style]}>{children}</View>;
}

function DropdownMenuTrigger({ onPress, children, style }: { onPress: () => void; children: React.ReactNode; style?: any }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.trigger, style]}>
      <Text>{children}</Text>
    </TouchableOpacity>
  );
}

function DropdownMenuContent({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.content, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  dropdownMenu: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  trigger: {
    padding: 8,
    backgroundColor: "#007bff",
    borderRadius: 4,
  },
  content: {
    marginTop: 8,
    padding: 8,
    backgroundColor: "#f8f9fa",
    borderRadius: 4,
  },
});

export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent };
