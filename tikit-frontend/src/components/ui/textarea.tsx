import React from "react";
import { TextInput, StyleSheet } from "react-native";

const Textarea = ({ style, ...props }: { style?: any; [key: string]: any }) => {
  return <TextInput style={[styles.textarea, style]} multiline {...props} />;
};

const styles = StyleSheet.create({
  textarea: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 8,
    fontSize: 16,
    textAlignVertical: "top",
  },
});

export { Textarea };
