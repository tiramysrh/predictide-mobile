// components/themed-text.tsx
import React from "react";
import { Text, TextProps, TextStyle } from "react-native";

type ThemedTextProps = TextProps & {
  type?: 
    | "title"
    | "subtitle"
    | "link"
    | "defaultSemiBold"
    | "default"
    | string;
};

const styleForType = (type?: string): TextStyle | undefined => {
  switch (type) {
    case "title":
      return { fontSize: 20, fontWeight: "700" } as TextStyle;
    case "subtitle":
      return { fontSize: 16, fontWeight: "600" } as TextStyle;
    case "link":
      return { color: "#1e90ff", textDecorationLine: "underline" } as TextStyle;
    case "defaultSemiBold":
      return { fontWeight: "600" } as TextStyle;
    default:
      return undefined;
  }
};

export const ThemedText: React.FC<ThemedTextProps> = ({ children, style, type, ...rest }) => {
  const tStyle = styleForType(type);
  return (
    <Text {...rest} style={[tStyle as any, style]}>
      {children}
    </Text>
  );
};

export default ThemedText;