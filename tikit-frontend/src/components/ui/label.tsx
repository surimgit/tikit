"use client";

import * as React from "react";
import { Text, StyleSheet } from "react-native";

function Label({ children, style }: { children: React.ReactNode; style?: any }) {
  return <Text style={[styles.label, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  label: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    fontSize: 14,
    fontWeight: "500",
    opacity: 1,
  },
});

export { Label };
