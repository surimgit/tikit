import * as React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { ChevronDownIcon } from "lucide-react-native";

function NavigationMenu({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.navigationMenu, style]}>{children}</View>;
}

function NavigationMenuList({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.navigationMenuList, style]}>{children}</View>;
}

function NavigationMenuItem({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.navigationMenuItem, style]}>{children}</View>;
}

function NavigationMenuTrigger({ label, onPress, style }: { label: string; onPress: () => void; style?: any }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.navigationMenuTrigger, style]}>
      <Text style={styles.triggerText}>{label}</Text>
      <ChevronDownIcon style={styles.icon} />
    </TouchableOpacity>
  );
}

function NavigationMenuContent({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.navigationMenuContent, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  navigationMenu: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 16,
  },
  navigationMenuList: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  navigationMenuItem: {
    marginHorizontal: 4,
  },
  navigationMenuTrigger: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderRadius: 4,
    backgroundColor: "#f0f0f0",
  },
  triggerText: {
    color: "#000",
    marginRight: 4,
  },
  icon: {
    color: "#000",
  },
  navigationMenuContent: {
    padding: 8,
    backgroundColor: "#fff",
    borderRadius: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
});

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
};
