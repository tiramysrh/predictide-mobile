// components/components/collapsible.tsx
import ThemedText from '../themed-text';
import IconSymbol from '../icon-symbol';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

export const Collapsible: React.FC<any> = ({ title, children }) => {
  const [open, setOpen] = React.useState(false);
  return (
    <View style={{ borderWidth: 1, borderColor: '#eee', marginVertical: 6 }}>
      <Pressable onPress={() => setOpen(!open)} style={{ padding: 10, flexDirection: 'row', alignItems: 'center' }}>
        <IconSymbol name={open ? '▾' : '▸'} />
        <ThemedText style={{ marginLeft: 8 }}>{title}</ThemedText>
      </Pressable>
      {open && <View style={{ padding: 10 }}>{children ?? <Text>No content</Text>}</View>}
    </View>
  );
};

export default Collapsible;