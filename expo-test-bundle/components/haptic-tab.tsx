import React from "react";
import { Pressable, Text, View } from "react-native";

/*
  Simplified HapticTab stub.
  Avoids importing router/library types that cause cross-package TS errors.
  Exports both named and default so both import styles work.
*/

export type HapticTabProps = {
  children?: React.ReactNode;
  onPress?: () => void;
  style?: any;
};

export const HapticTab: React.FC<HapticTabProps> = ({ children, onPress, style }) => {
  return (
    <Pressable onPress={onPress} style={style ?? { padding: 8 }}>
      <View>{children ?? <Text>Tab</Text>}</View>
    </Pressable>
  );
};

export default HapticTab;
