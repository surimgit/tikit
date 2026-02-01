"use client";

import * as React from "react";
import { View, Text, StyleSheet } from "react-native";

import { cn } from "./utils";

// Format: { THEME_NAME: CSS_SELECTOR }
const THEMES = { light: "", dark: ".dark" } as const;

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode;
    icon?: React.ComponentType;
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  );
};

type ChartContextProps = {
  config: ChartConfig;
};

const ChartContext = React.createContext<ChartContextProps | null>(null);

function useChart() {
  const context = React.useContext(ChartContext);

  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />");
  }

  return context;
}

function ChartContainer({ style, children, ...props }: { style?: any; children?: React.ReactNode; [key: string]: any }) {
  return (
    <View style={[styles.chartContainer, style]} {...props}>
      <Text>Chart Placeholder</Text>
      {children}
    </View>
  );
}

function ChartTooltip({ style, children, ...props }: { style?: any; children?: React.ReactNode; [key: string]: any }) {
  return (
    <View style={[styles.chartTooltip, style]} {...props}>
      <Text>Tooltip Placeholder</Text>
      {children}
    </View>
  );
}

function ChartLegend({ style, children, ...props }: { style?: any; children?: React.ReactNode; [key: string]: any }) {
  return (
    <View style={[styles.chartLegend, style]} {...props}>
      <Text>Legend Placeholder</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  chartContainer: {
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  chartTooltip: {
    padding: 8,
    backgroundColor: "#f8f9fa",
    borderRadius: 4,
  },
  chartLegend: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "center",
  },
});

export { ChartContainer, ChartTooltip, ChartLegend };
