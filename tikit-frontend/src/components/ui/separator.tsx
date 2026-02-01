"use client";

import * as React from "react";
import { View, StyleSheet } from "react-native";

function Separator({
  orientation = "horizontal",
  style,
}: {
  orientation?: "horizontal" | "vertical";
  style?: any;
}) {
  return (
    <View
      style={[
        orientation === "horizontal" ? styles.horizontal : styles.vertical,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  horizontal: {
    height: 1,
    width: "100%",
    backgroundColor: "#ccc",
  },
  vertical: {
    width: 1,
    height: "100%",
    backgroundColor: "#ccc",
  },
});

export { Separator };
