import * as React from "react";
import { View, StyleSheet } from "react-native";

function Skeleton({ style }: { style?: any }) {
  return <View style={[styles.skeleton, style]} />;
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: "#e0e0e0",
    borderRadius: 8,
    height: 20,
    width: "100%",
    animation: "pulse 1.5s infinite",
  },
});

export { Skeleton };
