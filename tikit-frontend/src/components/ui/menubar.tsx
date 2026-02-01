import * as React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react-native";

function Menubar({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.menubar, style]}>{children}</View>;
}

function MenubarMenu({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.menubarMenu, style]}>{children}</View>;
}

function MenubarTrigger({ label, onPress, style }: { label: string; onPress: () => void; style?: any }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.menubarTrigger, style]}>
      <Text style={styles.triggerText}>{label}</Text>
    </TouchableOpacity>
  );
}

function MenubarContent({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.menubarContent, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  menubar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    backgroundColor: "#f0f0f0",
    borderRadius: 4,
  },
  menubarMenu: {
    flexDirection: "column",
    backgroundColor: "#fff",
    borderRadius: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  menubarTrigger: {
    padding: 8,
    borderRadius: 4,
    backgroundColor: "#e0e0e0",
  },
  triggerText: {
    color: "#000",
  },
  menubarContent: {
    padding: 8,
    backgroundColor: "#fff",
    borderRadius: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
});

export { Menubar, MenubarMenu, MenubarTrigger, MenubarContent };
