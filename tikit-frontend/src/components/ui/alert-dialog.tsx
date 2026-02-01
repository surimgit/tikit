"use client";

import * as React from "react";
import { View, Text, StyleSheet } from "react-native";

function AlertDialog({ ...props }: { children?: React.ReactNode }) {
  return <View style={styles.dialog} {...props} />;
}

function AlertDialogTrigger({ ...props }: { children?: React.ReactNode }) {
  return <View style={styles.trigger} {...props} />;
}

function AlertDialogContent({ style, ...props }: { style?: any; children?: React.ReactNode }) {
  return <View style={[styles.content, style]} {...props} />;
}

const styles = StyleSheet.create({
  dialog: {
    padding: 20,
    backgroundColor: "#fff",
  },
  trigger: {
    padding: 10,
    backgroundColor: "#007bff",
  },
  content: {
    padding: 15,
    backgroundColor: "#f8f9fa",
  },
});

export { AlertDialog, AlertDialogTrigger, AlertDialogContent };
