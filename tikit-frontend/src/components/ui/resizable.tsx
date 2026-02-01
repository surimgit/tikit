"use client";

import * as React from "react";
import { View, StyleSheet } from "react-native";

function ResizablePanelGroup({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: any;
}) {
  return <View style={[styles.panelGroup, style]}>{children}</View>;
}

function ResizablePanel({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

function ResizableHandle({ style }: { style?: any }) {
  return <View style={[styles.handle, style]} />;
}

const styles = StyleSheet.create({
  panelGroup: {
    flex: 1,
    flexDirection: "row",
  },
  panel: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  handle: {
    width: 4,
    backgroundColor: "#ccc",
  },
});

export { ResizablePanelGroup, ResizablePanel, ResizableHandle };
