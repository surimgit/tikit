"use client";

import * as React from "react";
import { View, Text, StyleSheet } from "react-native";

import { cn } from "./utils";

function Calendar({ style, ...props }: { style?: any; [key: string]: any }) {
  return (
    <View style={[styles.calendar, style]} {...props}>
      <Text>Calendar Component Placeholder</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  calendar: {
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
});

export { Calendar };
