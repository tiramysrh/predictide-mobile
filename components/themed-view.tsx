// components/themed-view.tsx
import React from 'react';
import { View, ViewProps } from 'react-native';

type Props = ViewProps & {
  children?: React.ReactNode;
};

export function ThemedView({ children, style, ...rest }: Props): JSX.Element {
  return (
    <View style={style} {...rest}>
      {children}
    </View>
  );
}
