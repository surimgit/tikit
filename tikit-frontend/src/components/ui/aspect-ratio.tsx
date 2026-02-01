"use client";

import { View, StyleSheet } from "react-native";

function AspectRatio({ style, aspectRatio = 1, ...props }: { style?: any; aspectRatio?: number }) {
  return <View style={[styles.aspectRatio, { aspectRatio }, style]} {...props} />;
}

const styles = StyleSheet.create({
  aspectRatio: {
    width: "100%",
  },
});

export { AspectRatio };
