"use client";

import * as React from "react";
import { ScrollView, View, StyleSheet } from "react-native";

function ScrollArea({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: any;
}) {
  return (
    <ScrollView style={[styles.scrollArea, style]}>{children}</ScrollView>
  );
}

function ScrollBar() {
  // ScrollBar는 React Native에서 기본적으로 제공되지 않으므로 생략하거나 커스텀 구현 필요
  return <View style={styles.scrollBar} />;
}

const styles = StyleSheet.create({
  scrollArea: {
    flex: 1,
  },
  scrollBar: {
    width: 4,
    backgroundColor: "#ccc",
  },
});

export { ScrollArea, ScrollBar };
