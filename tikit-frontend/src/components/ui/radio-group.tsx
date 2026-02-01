"use client";

import * as React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";

function RadioGroup({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.radioGroup, style]}>{children}</View>;
}

function RadioGroupItem({ selected, onPress, style }: { selected: boolean; onPress: () => void; style?: any }) {
  return (
    <TouchableOpacity
      style={[styles.radioItem, selected && styles.radioItemSelected, style]}
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  radioGroup: {
    flexDirection: "row",
    gap: 12,
  },
  radioItem: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
  },
  radioItemSelected: {
    backgroundColor: "#4caf50",
  },
});

export { RadioGroup, RadioGroupItem };
