import React from "react";
import { Text, TextStyle, View, ViewStyle } from "react-native";

type IconSymbolProps = {
  name?: string;
  size?: number;
  color?: string;
  weight?: string;
  style?: ViewStyle | TextStyle | any;
};

export const IconSymbol: React.FC<IconSymbolProps> = ({ name, size, color, style }) => {
  // Simple stub that respects size/color by adjusting fontSize and color.
  const textStyle: TextStyle = {
    fontSize: size ?? 16,
    color: color ?? "#000",
    lineHeight: (size ?? 16) + 2
  };

  return (
    <View style={[{ alignItems: "center", justifyContent: "center" }, style]}>
      <Text style={textStyle}>{name ?? "🔖"}</Text>
    </View>
  );
};

export default IconSymbol;