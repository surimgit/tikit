"use client";

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

const Tabs = ({ style, ...props }: { style?: any; [key: string]: any }) => {
  return <View style={[styles.tabs, style]} {...props} />;
};

const TabsList = ({ style, ...props }: { style?: any; [key: string]: any }) => {
  return <View style={[styles.tabsList, style]} {...props} />;
};

const TabsTrigger = ({ style, ...props }: { style?: any; [key: string]: any }) => {
  return (
    <TouchableOpacity style={[styles.tabsTrigger, style]} {...props}>
      <Text>{props.children}</Text>
    </TouchableOpacity>
  );
};

const TabsContent = ({ style, ...props }: { style?: any; [key: string]: any }) => {
  return <View style={[styles.tabsContent, style]} {...props} />;
};

const styles = StyleSheet.create({
  tabs: {
    flexDirection: "column",
    gap: 8,
  },
  tabsList: {
    backgroundColor: "#f0f0f0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    padding: 4,
  },
  tabsTrigger: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "transparent",
  },
  tabsContent: {
    flex: 1,
  },
});

export { Tabs, TabsList, TabsTrigger, TabsContent };
