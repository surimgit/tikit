"use client";

import { View, Image, Text, StyleSheet } from "react-native";

function Avatar({ style, ...props }: { style?: any; children?: React.ReactNode }) {
  return <View style={[styles.avatar, style]} {...props} />;
}

function AvatarImage({ style, source, ...props }: { style?: any; source: any }) {
  return <Image style={[styles.avatarImage, style]} source={source} {...props} />;
}

function AvatarFallback({ style, children, ...props }: { style?: any; children?: React.ReactNode }) {
  return (
    <View style={[styles.avatarFallback, style]} {...props}>
      <Text>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarFallback: {
    backgroundColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
  },
});

export { Avatar, AvatarImage, AvatarFallback };
