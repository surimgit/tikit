"use client";

import * as React from "react";
import { View, TextInput, Text, StyleSheet } from "react-native";

function InputOTP({ style, ...props }: { style?: any; [key: string]: any }) {
  return <View style={[styles.inputOTPContainer, style]} {...props} />;
}

function InputOTPGroup({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.inputOTPGroup, style]}>{children}</View>;
}

function InputOTPSlot({ index, char, isActive, style }: { index: number; char?: string; isActive?: boolean; style?: any }) {
  return (
    <View
      style={[styles.inputOTPSlot, isActive && styles.activeSlot, style]}
    >
      <Text>{char}</Text>
    </View>
  );
}

function InputOTPSeparator({ style }: { style?: any }) {
  return <Text style={[styles.separator, style]}>-</Text>;
}

const styles = StyleSheet.create({
  inputOTPContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  inputOTPGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  inputOTPSlot: {
    height: 36,
    width: 36,
    borderWidth: 1,
    borderColor: "#ccc",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
  },
  activeSlot: {
    borderColor: "#4caf50",
  },
  separator: {
    fontSize: 18,
    color: "#000",
  },
});

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };
