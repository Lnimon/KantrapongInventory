import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AddScreen from './AddScreen';
import HomeScreen from './index';
import ProductDetailScreen from './ProductDetailScreen';
import ProfileScreen from './ProfileScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="HomeScreen"
      screenOptions={{
        headerStyle: { backgroundColor: '#007AFF' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700', fontSize: 20 },
        headerTitleAlign: 'center',
      }}
    >
      {/* หน้า Home */}
      <Stack.Screen
        name="HomeScreen"
        component={HomeScreen}
        options={{ headerShown: false }} // เราใช้ header ของ HomeScreen เอง
      />

      {/* หน้าโปรไฟล์ */}
      <Stack.Screen
        name="ProfileScreen"
        component={ProfileScreen}
        options={{
          title: 'โปรไฟล์ของฉัน',
          presentation: 'modal', // เปิดแบบ modal เต็มหน้าจอ (iOS/Android)
        }}
      />

      <Stack.Screen name="AddScreen" component={AddScreen} options={{ title: 'เพิ่มสินค้า' }} />
      <Stack.Screen name="ProductDetailScreen" component={ProductDetailScreen} options={{ title: 'รายละเอียดสินค้า' }} />
    </Stack.Navigator>
  );
}
