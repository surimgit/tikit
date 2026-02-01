import * as React from "react";
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
  Dimensions,
  Platform,
  Vibration,
  TouchableWithoutFeedback,
} from "react-native";
import { Check, ChevronRight, Circle } from "lucide-react-native";

// Context 정의
interface MenuContextType {
  visible: boolean;
  position: { x: number; y: number };
  openMenu: (x: number, y: number) => void;
  closeMenu: () => void;
}

const MenuContext = React.createContext<MenuContextType | null>(null);

function useMenu(): MenuContextType {
  const context = React.useContext(MenuContext);
  if (!context) {
    throw new Error("ContextMenu components must be used within a ContextMenu");
  }
  return context;
}

function ContextMenu({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = React.useState(false);
  const [position, setPosition] = React.useState({ x: 0, y: 0 });

  const openMenu = (x: number, y: number) => {
    if (Platform.OS === "android") Vibration.vibrate(50);
    const { width, height } = Dimensions.get("window");
    const menuWidth = 200;
    const menuHeight = 250;

    let adjustedX = x;
    let adjustedY = y;

    if (x + menuWidth > width) adjustedX = x - menuWidth;
    if (y + menuHeight > height) adjustedY = y - menuHeight;

    setPosition({ x: adjustedX, y: adjustedY });
    setVisible(true);
  };

  const closeMenu = () => setVisible(false);

  return (
    <MenuContext.Provider value={{ visible, position, openMenu, closeMenu }}>
      {children}
    </MenuContext.Provider>
  );
}

function ContextMenuTrigger({ children, disabled = false }: { children: React.ReactNode; disabled?: boolean }) {
  const { openMenu } = useMenu();

  return (
    <Pressable
      disabled={disabled}
      delayLongPress={200}
      onLongPress={(e) => {
        const { pageX, pageY } = e.nativeEvent;
        openMenu(pageX, pageY);
      }}
    >
      {children}
    </Pressable>
  );
}

function ContextMenuContent({ children }: { children: React.ReactNode }) {
  const { visible, position, closeMenu } = useMenu();

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={closeMenu}>
      <TouchableWithoutFeedback onPress={closeMenu}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.menu, { top: position.y, left: position.x }]}>{children}</View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  menu: {
    position: "absolute",
    width: 200,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
});

export { ContextMenu, ContextMenuTrigger, ContextMenuContent };