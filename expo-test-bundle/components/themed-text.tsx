import React from "react";
import { Text, TextProps, TextStyle } from "react-native";

type ThemedTextProps = TextProps & { type?: "title"|"subtitle"|"link"|"defaultSemiBold"|string };

const styleForType = (type?: string): TextStyle|undefined => {
  switch (type) {
    case "title": return { fontSize:20, fontWeight:"700" };
    case "subtitle": return { fontSize:16, fontWeight:"600" };
    case "link": return { color:"#1e90ff", textDecorationLine:"underline" };
    case "defaultSemiBold": return { fontWeight:"600" };
    default: return undefined;
  }
};

export const ThemedText: React.FC<ThemedTextProps> = ({ children, style, type, ...rest }) => {
  const tStyle = styleForType(type);
  return <Text {...rest} style={[tStyle as any, style]}>{children}</Text>;
};

export default ThemedText;