import React from "react";
import { ScrollView, View, ViewProps } from "react-native";

export type ParallaxScrollViewProps = ViewProps & {
  children?: React.ReactNode;
  headerBackgroundColor?: { light: string; dark: string } | string;
  headerImage?: React.ReactNode;
};

export const ParallaxScrollView: React.FC<ParallaxScrollViewProps> = ({
  children,
  headerBackgroundColor,
  headerImage,
  style,
  ...rest
}) => {
  const background =
    typeof headerBackgroundColor === "string"
      ? headerBackgroundColor
      : headerBackgroundColor?.light || "#FFFFFF";

  return (
    <View style={[{ flex: 1 }, style]} {...rest}>
      <View
        style={{
          height: 200,
          backgroundColor: background,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {headerImage}
      </View>
      <ScrollView contentContainerStyle={{ padding: 16 }}>{children as any}</ScrollView>
    </View>
  );
};

export default ParallaxScrollView;