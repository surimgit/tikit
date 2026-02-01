import React from "react";
import { View, Text, StyleSheet, TextInput } from "react-native";

const Form = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

const FormItem = ({ style, ...props }: { style?: any; [key: string]: any }) => {
  return <View style={[styles.formItem, style]} {...props} />;
};

const FormLabel = ({ style, ...props }: { style?: any; [key: string]: any }) => {
  return <Text style={[styles.formLabel, style]} {...props} />;
};

const FormControl = ({ style, ...props }: { style?: any; [key: string]: any }) => {
  return <TextInput style={[styles.formControl, style]} {...props} />;
};

const FormDescription = ({ style, ...props }: { style?: any; [key: string]: any }) => {
  return <Text style={[styles.formDescription, style]} {...props} />;
};

const FormMessage = ({ style, ...props }: { style?: any; [key: string]: any }) => {
  return <Text style={[styles.formMessage, style]} {...props} />;
};

const styles = StyleSheet.create({
  formItem: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
  },
  formControl: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 8,
    fontSize: 16,
  },
  formDescription: {
    fontSize: 14,
    color: "#6c757d",
    marginTop: 4,
  },
  formMessage: {
    fontSize: 14,
    color: "#dc3545",
    marginTop: 4,
  },
});

export { Form, FormItem, FormLabel, FormControl, FormDescription, FormMessage };
