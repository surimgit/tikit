"use client";

import * as React from "react";
import { View, StyleSheet } from "react-native";
import { cn } from "./utils";

function DrawerOverlay({
  style,
  ...props
}: {
  style?: any;
  [key: string]: any;
}) {
  return (
    <View
      style={[
        styles.overlay,
        style,
      ]}
      {...props}
    />
  );
}

function DrawerContent({
  style,
  children,
  ...props
}: {
  style?: any;
  children: React.ReactNode;
  [key: string]: any;
}) {
  return (
    <View style={[styles.content, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 50,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  content: {
    position: "absolute",
    zIndex: 50,
    flex: 1,
    backgroundColor: "white",
  },
});

export { DrawerOverlay, DrawerContent };
