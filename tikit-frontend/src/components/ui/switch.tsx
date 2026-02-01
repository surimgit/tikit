"use client";

import * as React from "react";
import { View, StyleSheet, Switch as RNSwitch } from "react-native";

function Switch({
  value,
  onValueChange,
  style,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
  style?: any;
}) {
  return (
    <View style={[styles.container, style]}>
      <RNSwitch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: "#ccc", true: "#4caf50" }}
        thumbColor={value ? "#fff" : "#f4f3f4"}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
});

export { Switch };
