import { View, Text, StyleSheet } from "react-native";

function Card({ style, ...props }: { style?: any; [key: string]: any }) {
  return <View style={[styles.card, style]} {...props} />;
}

function CardHeader({ style, ...props }: { style?: any; [key: string]: any }) {
  return <View style={[styles.cardHeader, style]} {...props} />;
}

function CardTitle({ style, ...props }: { style?: any; [key: string]: any }) {
  return <Text style={[styles.cardTitle, style]} {...props} />;
}

function CardDescription({ style, ...props }: { style?: any; [key: string]: any }) {
  return <Text style={[styles.cardDescription, style]} {...props} />;
}

function CardAction({ style, ...props }: { style?: any; [key: string]: any }) {
  return <View style={[styles.cardAction, style]} {...props} />;
}

function CardContent({ style, ...props }: { style?: any; [key: string]: any }) {
  return <View style={[styles.cardContent, style]} {...props} />;
}

function CardFooter({ style, ...props }: { style?: any; [key: string]: any }) {
  return <View style={[styles.cardFooter, style]} {...props} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  cardDescription: {
    color: "#6c757d",
  },
  cardAction: {
    alignSelf: "flex-end",
  },
  cardContent: {
    marginTop: 8,
  },
  cardFooter: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    paddingTop: 8,
  },
});

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
};
