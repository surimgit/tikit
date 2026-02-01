"use client";

import * as React from "react";
import { View, StyleSheet, Slider as RNSlider } from "react-native";

function Slider({
  value,
  onValueChange,
  minimumValue = 0,
  maximumValue = 100,
  style,
}: {
  value: number;
  onValueChange: (value: number) => void;
  minimumValue?: number;
  maximumValue?: number;
  style?: any;
}) {
  return (
    <View style={[styles.container, style]}>
      <RNSlider
        value={value}
        onValueChange={onValueChange}
        minimumValue={minimumValue}
        maximumValue={maximumValue}
        style={styles.slider}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  slider: {
    width: "100%",
    height: 40,
  },
});

export { Slider };
