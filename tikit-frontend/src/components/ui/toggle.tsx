import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

const Toggle = ({ style, children, ...props }: { style?: any; [key: string]: any }) => {
  return (
    <TouchableOpacity style={[styles.toggle, style]} {...props}>
      <Text>{children}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#ddd",
  },
});

export { Toggle };
