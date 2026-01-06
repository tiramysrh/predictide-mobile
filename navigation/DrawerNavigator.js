// navigation/DrawerNavigator.js
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useContext } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../constants/theme';
import { AuthContext } from '../contexts/AuthContext';
import AdminHomeScreen from '../screens/AdminHomeScreen';
import HomeScreen from '../screens/HomeScreen';
import PendingUserDetail from '../screens/PendingUserDetail';
import PendingUsersScreen from '../screens/PendingUsersScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SignUpScreen from '../screens/SignUpScreen';
import UserListScreen from '../screens/UserListScreen'; // existing-users screen (keep if present)

// placeholder screens for routes you might implement later
function HABDataScreen() { return <View style={styles.screen}><Text>HAB Data</Text></View>; }
function HABVerificationScreen() { return <View style={styles.screen}><Text>HAB Verification</Text></View>; }
function HABReportScreen() { return <View style={styles.screen}><Text>HAB Report</Text></View>; }
function EducationScreen() { return <View style={styles.screen}><Text>Education Contents</Text></View>; }
function MitigationScreen() { return <View style={styles.screen}><Text>Mitigation Strategies</Text></View>; }
function CommunityScreen() { return <View style={styles.screen}><Text>Community Discussion</Text></View>; }

const Drawer = createDrawerNavigator();

// Custom drawer content
function CustomDrawerContent(props) {
  const { logout, profile } = useContext(AuthContext);

  const MenuItem = ({ label, onPress, testID }) => (
    <TouchableOpacity style={styles.item} onPress={onPress} testID={testID}>
      <Text style={styles.itemText}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.drawer}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Predictide</Text>
        <Text style={styles.headerSubtitle}>{profile?.name ?? ''}</Text>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingVertical: 12 }}>
        <MenuItem label="Home" onPress={() => props.navigation.navigate('Home')} />
        <MenuItem label="User Management" onPress={() => props.navigation.navigate('AdminHome')} />
        <MenuItem label="HAB Data" onPress={() => props.navigation.navigate('HABData')} />
        <MenuItem label="HAB Verification" onPress={() => props.navigation.navigate('HABVerification')} />
        <MenuItem label="HAB Report" onPress={() => props.navigation.navigate('HABReport')} />
        <MenuItem label="Education Contents" onPress={() => props.navigation.navigate('Education')} />
        <MenuItem label="Mitigation Strategies" onPress={() => props.navigation.navigate('Mitigation')} />
        <MenuItem label="Community Discussion" onPress={() => props.navigation.navigate('Community')} />
        <View style={styles.divider} />
        <MenuItem label="Profile" onPress={() => props.navigation.navigate('Profile')} />
        <MenuItem label="Sign Up" onPress={() => props.navigation.navigate('SignUp')} />
        <MenuItem label="Log Out" onPress={() => logout()} />
      </ScrollView>
    </SafeAreaView>
  );
}

export default function DrawerNavigator() {
  return (
    <Drawer.Navigator
      initialRouteName="Home"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front'
      }}
    >
      <Drawer.Screen name="Home" component={HomeScreen} />
      <Drawer.Screen name="Profile" component={ProfileScreen} />
      <Drawer.Screen name="AdminHome" component={AdminHomeScreen} />
      <Drawer.Screen name="UserList" component={UserListScreen} />
      <Drawer.Screen name="PendingUsers" component={PendingUsersScreen} />
      <Drawer.Screen name="PendingUserDetail" component={PendingUserDetail} />
      <Drawer.Screen name="SignUp" component={SignUpScreen} />
      <Drawer.Screen name="HABData" component={HABDataScreen} />
      <Drawer.Screen name="HABVerification" component={HABVerificationScreen} />
      <Drawer.Screen name="HABReport" component={HABReportScreen} />
      <Drawer.Screen name="Education" component={EducationScreen} />
      <Drawer.Screen name="Mitigation" component={MitigationScreen} />
      <Drawer.Screen name="Community" component={CommunityScreen} />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  drawer: { flex: 1, backgroundColor: Colors.background },
  header: {
    padding: 18,
    backgroundColor: Colors.primary,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerSubtitle: { color: '#e6ffe6', marginTop: 4, fontSize: 12 },
  item: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderBottomColor: '#eef6ef',
    borderBottomWidth: 1,
  },
  itemText: { color: Colors.text, fontSize: 16 },
  divider: { height: 1, backgroundColor: '#e6f0e8', marginVertical: 10 }
});