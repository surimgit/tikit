"use client";

import * as React from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";

function Command({ style, children, ...props }: { style?: any; children?: React.ReactNode }) {
  return (
    <View style={[styles.command, style]} {...props}>
      {children}
    </View>
  );
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  style,
  ...props
}: {
  title?: string;
  description?: string;
  children?: React.ReactNode;
  style?: any;
}) {
  return (
    <View style={[styles.dialog, style]} {...props}>
      <Text style={styles.dialogTitle}>{title}</Text>
      <Text style={styles.dialogDescription}>{description}</Text>
      {children}
    </View>
  );
}

function CommandInput({ style, ...props }: { style?: any }) {
  return <TextInput style={[styles.input, style]} {...props} />;
}

function CommandList({ style, children, ...props }: { style?: any; children?: React.ReactNode }) {
  return (
    <View style={[styles.list, style]} {...props}>
      {children}
    </View>
  );
}

function CommandItem({ style, children, ...props }: { style?: any; children?: React.ReactNode }) {
  return (
    <View style={[styles.item, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  command: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 16,
  },
  dialog: {
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 8,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  dialogDescription: {
    fontSize: 14,
    color: "#6c757d",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    padding: 8,
    marginBottom: 8,
  },
  list: {
    marginTop: 8,
  },
  item: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
});

export { Command, CommandDialog, CommandInput, CommandList, CommandItem };
