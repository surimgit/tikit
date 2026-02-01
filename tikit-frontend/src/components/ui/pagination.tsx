import * as React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

function Pagination({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.pagination, style]}>{children}</View>;
}

function PaginationContent({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.paginationContent, style]}>{children}</View>;
}

function PaginationItem({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.paginationItem, style]}>{children}</View>;
}

type PaginationLinkProps = {
  isActive?: boolean;
  onPress: () => void;
  label: string;
  style?: any;
};

function PaginationLink({ isActive, onPress, label, style }: PaginationLinkProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.paginationLink, isActive && styles.activeLink, style]}
    >
      <Text style={styles.linkText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 16,
  },
  paginationContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  paginationItem: {
    marginHorizontal: 4,
  },
  paginationLink: {
    padding: 8,
    borderRadius: 4,
    backgroundColor: "#f0f0f0",
  },
  activeLink: {
    backgroundColor: "#4caf50",
  },
  linkText: {
    color: "#000",
  },
});

export { Pagination, PaginationContent, PaginationItem, PaginationLink };
