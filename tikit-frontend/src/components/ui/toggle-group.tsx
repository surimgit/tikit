"use client";

import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";

const ToggleGroupContext = React.createContext({
  size: "default",
  variant: "default",
});

const ToggleGroup = ({ style, children, ...props }: { style?: any; [key: string]: any }) => {
  return (
    <View style={[styles.toggleGroup, style]} {...props}>
      <ToggleGroupContext.Provider value={{ size: "default", variant: "default" }}>
        {children}
      </ToggleGroupContext.Provider>
    </View>
  );
};

const ToggleGroupItem = ({ style, children, ...props }: { style?: any; [key: string]: any }) => {
  return (
    <TouchableOpacity style={[styles.toggleGroupItem, style]} {...props}>
      <Text>{children}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  toggleGroup: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    overflow: "hidden",
  },
  toggleGroupItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#ddd",
  },
});

export { ToggleGroup, ToggleGroupItem };
