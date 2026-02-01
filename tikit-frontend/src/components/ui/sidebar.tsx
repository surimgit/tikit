import * as React from "react";
import { View, StyleSheet } from "react-native";

const SidebarContext = React.createContext<{
  open: boolean;
  toggleSidebar: () => void;
} | null>(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }
  return context;
}

function SidebarProvider({
  children,
  defaultOpen = true,
}: {
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = React.useState(defaultOpen);

  const value = {
    open,
    toggleSidebar: () => setOpen((prev) => !prev),
  };

  return (
    <SidebarContext.Provider value={value}>
      <View style={[styles.sidebar, open ? styles.open : styles.closed]}>
        {children}
      </View>
    </SidebarContext.Provider>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 250,
    backgroundColor: "#f4f4f4",
    padding: 16,
  },
  open: {
    display: "flex",
  },
  closed: {
    display: "none",
  },
});

export { SidebarProvider, useSidebar };
