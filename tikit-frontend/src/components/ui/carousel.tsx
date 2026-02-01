import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";

function Carousel({ style, children, ...props }: { style?: any; children?: React.ReactNode; [key: string]: any }) {
  return (
    <View style={[styles.carousel, style]} {...props}>
      <ScrollView horizontal>{children}</ScrollView>
    </View>
  );
}

function CarouselContent({ style, children, ...props }: { style?: any; children?: React.ReactNode; [key: string]: any }) {
  return (
    <View style={[styles.carouselContent, style]} {...props}>
      {children}
    </View>
  );
}

function CarouselItem({ style, children, ...props }: { style?: any; children?: React.ReactNode; [key: string]: any }) {
  return (
    <View style={[styles.carouselItem, style]} {...props}>
      {children}
    </View>
  );
}

function CarouselPrevious({ onPress, style, ...props }: { onPress?: () => void; style?: any; [key: string]: any }) {
  return (
    <TouchableOpacity style={[styles.carouselButton, style]} onPress={onPress} {...props}>
      <Text>{"<"}</Text>
    </TouchableOpacity>
  );
}

function CarouselNext({ onPress, style, ...props }: { onPress?: () => void; style?: any; [key: string]: any }) {
  return (
    <TouchableOpacity style={[styles.carouselButton, style]} onPress={onPress} {...props}>
      <Text>{">"}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  carousel: {
    flexDirection: "row",
    overflow: "hidden",
  },
  carouselContent: {
    flexDirection: "row",
  },
  carouselItem: {
    width: 200,
    height: 150,
    marginHorizontal: 10,
    backgroundColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
  },
  carouselButton: {
    position: "absolute",
    top: "50%",
    backgroundColor: "#000",
    padding: 10,
    borderRadius: 5,
  },
});

export { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext };
