import React from 'react';
import { Text, View } from 'react-native';

export const IconSymbol: React.FC<{ name?: string }> = ({ name }) => {
  return (
    <View>
      <Text>{name ?? '🔖'}</Text>
    </View>
  );
};

export default IconSymbol;
