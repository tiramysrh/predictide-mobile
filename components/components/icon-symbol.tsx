// components/components/icon-symbol.tsx
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  name?: string;
  size?: number;
};

export function IconSymbol({ name = '?', size = 20 }: Props): JSX.Element {
  return (
    <View style={[styles.container, { width: size + 8, height: size + 8 }]}>
      <Text style={[styles.iconText, { fontSize: size * 0.8 }]}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E6F4EA',
    borderRadius: 50,
  },
  iconText: {
    color: '#2E8B57',
    fontWeight: '700',
  },
});
