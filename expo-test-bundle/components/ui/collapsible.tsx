import ThemedText from "@/components/themed-text";
import IconSymbol from "@/components/ui/icon-symbol";
import React from "react";
import { Pressable, View } from "react-native";

export const Collapsible: React.FC<any> = ({ title, children }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <View style={{ borderWidth: 1, borderColor: "#eee", marginVertical: 6 }}>
      <Pressable onPress={() => setIsOpen(!isOpen)} style={{ padding: 10, flexDirection: "row", alignItems: "center" }}>
        <IconSymbol size={18} name={isOpen ? "▾" : "▸"} />
        <ThemedText style={{ marginLeft: 8 }}>{title}</ThemedText>
      </Pressable>
      {isOpen && <View style={{ padding: 10 }}>{children as any}</View>}
    </View>
  );
};

export default Collapsible;