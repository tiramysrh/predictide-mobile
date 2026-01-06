import React from 'react';
import { registerRootComponent } from 'expo';
import { View, Text } from 'react-native';

function App() {
  return (
    <View style={{flex:1,alignItems:'center',justifyContent:'center'}}>
      <Text>Predictide — Minimal test (no router)</Text>
    </View>
  );
}

export default App;
registerRootComponent(App);
