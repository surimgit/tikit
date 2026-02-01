import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

function Breadcrumb({ style, ...props }: { style?: any; [key: string]: any }) {
  return <View style={[styles.breadcrumb, style]} {...props} />;
}

function BreadcrumbList({ style, ...props }: { style?: any; [key: string]: any }) {
  return <View style={[styles.breadcrumbList, style]} {...props} />;
}

function BreadcrumbItem({ style, ...props }: { style?: any; [key: string]: any }) {
  return <View style={[styles.breadcrumbItem, style]} {...props} />;
}

function BreadcrumbLink({ style, children, ...props }: { style?: any; children?: React.ReactNode; [key: string]: any }) {
  return (
    <TouchableOpacity style={[styles.breadcrumbLink, style]} {...props}>
      <Text>{children}</Text>
    </TouchableOpacity>
  );
}

function BreadcrumbPage({ style, ...props }: { style?: any; [key: string]: any }) {
  return <Text style={[styles.breadcrumbPage, style]} {...props} />;
}

function BreadcrumbSeparator({ style, children, ...props }: { style?: any; children?: React.ReactNode; [key: string]: any }) {
  return (
    <Text style={[styles.breadcrumbSeparator, style]} {...props}>
      {children ?? ">"}
    </Text>
  );
}

function BreadcrumbEllipsis({ style, ...props }: { style?: any; [key: string]: any }) {
  return <Text style={[styles.breadcrumbEllipsis, style]} {...props}>...</Text>;
}

const styles = StyleSheet.create({
  breadcrumb: {
    flexDirection: "row",
    alignItems: "center",
  },
  breadcrumbList: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  breadcrumbItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  breadcrumbLink: {
    color: "blue",
  },
  breadcrumbPage: {
    fontWeight: "bold",
  },
  breadcrumbSeparator: {
    marginHorizontal: 4,
  },
  breadcrumbEllipsis: {
    textAlign: "center",
  },
});

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
};
