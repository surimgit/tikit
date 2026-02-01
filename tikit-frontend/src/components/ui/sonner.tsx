"use client";

import * as React from "react";
import { View, Text, StyleSheet } from "react-native";

const Toaster = ({ message, style }: { message: string; style?: any }) => {
  return (
    <View style={[styles.toaster, style]}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  toaster: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: "#333",
    padding: 16,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  text: {
    color: "#fff",
    fontSize: 16,
  },
});

export { Toaster };
