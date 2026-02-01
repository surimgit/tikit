"use client";

import * as React from "react";
import { View, Text, StyleSheet } from "react-native";

const TooltipProvider = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

const Tooltip = ({ children }: { children: React.ReactNode }) => {
  return <View style={styles.tooltip}>{children}</View>;
};

const TooltipTrigger = ({ children }: { children: React.ReactNode }) => {
  return <View style={styles.tooltipTrigger}>{children}</View>;
};

const TooltipContent = ({ children, style }: { children: React.ReactNode; style?: any }) => {
  return <View style={[styles.tooltipContent, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  tooltip: {
    position: "relative",
  },
  tooltipTrigger: {
    padding: 8,
  },
  tooltipContent: {
    position: "absolute",
    backgroundColor: "#000",
    color: "#fff",
    padding: 8,
    borderRadius: 4,
    zIndex: 1000,
  },
});

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
