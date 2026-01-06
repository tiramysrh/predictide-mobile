import React from 'react';
import { Pressable, Text } from 'react-native';

export const ExternalLink: React.FC<any> = ({ children, onPress }) => {
  return (
    <Pressable onPress={onPress} style={{ padding: 4 }}>
      <Text>{children ?? 'Open'}</Text>
    </Pressable>
  );
};

export default ExternalLink;