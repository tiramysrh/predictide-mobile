import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';

<TouchableOpacity onPress={() => navigation.openDrawer()} style={{ marginLeft: 12 }}>
  <Ionicons name="menu" size={24} color={Colors.primary} />
</TouchableOpacity>
