import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

function Collapsible({ children, style, ...props }: { children?: React.ReactNode; style?: any }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View style={[styles.collapsible, style]} {...props}>
      {isOpen && <View>{children}</View>}
    </View>
  );
}

function CollapsibleTrigger({ onPress, style, children, ...props }: { onPress?: () => void; style?: any; children?: React.ReactNode }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.trigger, style]} {...props}>
      <Text style={styles.triggerText}>{children}</Text>
    </TouchableOpacity>
  );
}

function CollapsibleContent({ children, style, ...props }: { children?: React.ReactNode; style?: any }) {
  return (
    <View style={[styles.content, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  collapsible: {
    marginVertical: 8,
  },
  trigger: {
    padding: 10,
    backgroundColor: "#007bff",
    borderRadius: 4,
  },
  triggerText: {
    color: "#fff",
    textAlign: "center",
  },
  content: {
    padding: 10,
    backgroundColor: "#f8f9fa",
    borderRadius: 4,
  },
});

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
