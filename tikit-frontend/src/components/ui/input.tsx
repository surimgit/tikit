import * as React from "react";
import { TextInput, StyleSheet } from "react-native";

function Input({ style, ...props }: React.ComponentProps<typeof TextInput>) {
  return <TextInput style={[styles.input, style]} {...props} />;
}

const styles = StyleSheet.create({
  input: {
    height: 36,
    width: "100%",
    minWidth: 0,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#ccc",
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
});

export { Input };
