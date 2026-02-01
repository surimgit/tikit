"use client";

import * as React from "react";
import { View, Text, StyleSheet } from "react-native";

function Accordion({ ...props }: { children?: React.ReactNode; [key: string]: any }) {
  return <View style={styles.accordion} {...props} />;
}

function AccordionItem({
  style,
  ...props
}: { style?: any; [key: string]: any }) {
  return <View style={[styles.accordionItem, style]} {...props} />;
}

function AccordionTrigger({
  style,
  children,
  ...props
}: { style?: any; children?: React.ReactNode; [key: string]: any }) {
  return (
    <View style={[styles.accordionTrigger, style]} {...props}>
      <Text>{children}</Text>
    </View>
  );
}

function AccordionContent({
  style,
  children,
  ...props
}: { style?: any; children?: React.ReactNode; [key: string]: any }) {
  return (
    <View style={[styles.accordionContent, style]} {...props}>
      <Text>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  accordion: {
    // Add styles for accordion
  },
  accordionItem: {
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  accordionTrigger: {
    padding: 10,
    backgroundColor: "#f0f0f0",
  },
  accordionContent: {
    padding: 10,
  },
});

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
