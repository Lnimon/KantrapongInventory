import { useNavigation } from '@react-navigation/native';
import { Folder, Home, Package, PlusCircle, RefreshCw } from "lucide-react-native";
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image, SafeAreaView, StatusBar,
  StyleSheet, Text, TextInput, TouchableOpacity, View
} from 'react-native';

export default function HomeScreen() {
  const navigation = useNavigation();
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const API_URL = "http://nindam.sytes.net:3298/api/products";

  // ✅ ฟังก์ชันโหลดสินค้า
  const fetchProducts = () => {
    setLoading(true);
    fetch(API_URL)
      .then(response => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      })
      .then(data => {
        setProducts(data);
        setLoading(false);

        // ✅ ตรวจสอบสินค้าที่สต็อก < 5 แล้วแสดง Alert
        const lowStockItems = data.filter(item => Number(item.stock) < 5);
        if (lowStockItems.length > 0) {
          const names = lowStockItems.map(p => `• ${p.name} (เหลือ ${p.stock})`).join('\n');
          Alert.alert(
            "⚠️ สินค้าใกล้หมดสต็อก",
            `มีสินค้าจำนวน ${lowStockItems.length} รายการใกล้หมด:\n\n${names}`
          );
        }
      })
      .catch(err => { 
        setError('โหลดข้อมูลสินค้าไม่สำเร็จ'); 
        setLoading(false); 
      });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ✅ เพิ่มกรอบทองและตัวแดงถ้า stock < 5
  const renderItem = ({ item }) => (
    <View
      style={[
        styles.card,
        Number(item.stock) < 5 && { backgroundColor: '#FFF8E1', borderColor: '#FFD54F', borderWidth: 1 }
      ]}
    >
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.image} resizeMode="contain" />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Text style={{ textAlign: 'center', color: '#999' }}>No Image</Text>
        </View>
      )}
      <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
      <Text style={styles.price}>฿{Number(item.price).toLocaleString()}</Text>

      <Text
        style={[
          styles.stock,
          Number(item.stock) < 5 ? { color: '#FF3B30', fontWeight: '700' } : {}
        ]}
      >
        Stock: {item.stock}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <SafeAreaView style={styles.header}>
        <StatusBar barStyle="dark-content" />
        <Text style={styles.headerTitle}>
          <Text style={{ color: '#007AFF', fontWeight: '800' }}>iPhone</Text> Inventory
        </Text>

        <View style={styles.searchRow}>
          <TextInput
            style={[styles.searchInput, { flex: 1 }]}
            placeholder="🔍 ค้นหา iPhone..."
            placeholderTextColor="#999"
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
          <TouchableOpacity style={styles.refreshBtn} onPress={fetchProducts}>
            <RefreshCw size={20} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Content */}
      {loading ? (
        <ActivityIndicator size="large" color="#000" style={{ marginTop: 30 }} />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          numColumns={2}
          contentContainerStyle={styles.grid}
          ListEmptyComponent={<Text style={styles.noResult}>ไม่พบสินค้า</Text>}
        />
      )}

      {/* Floating Add Button */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddScreen')}>
        <PlusCircle size={32} color="#fff" />
      </TouchableOpacity>

      {/* Bottom Menu */}
      <View style={styles.bottomMenu}>
        <TouchableOpacity onPress={() => navigation.navigate('index')} style={styles.menuItem}>
          <Home size={22} color="#007AFF" />
          <Text style={styles.menuText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('ProductDetailScreen')} style={styles.menuItem}>
          <Package size={22} color="#007AFF" />
          <Text style={styles.menuText}>Products</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('CategoriesScreen')} style={styles.menuItem}>
          <Folder size={22} color="#007AFF" />
          <Text style={styles.menuText}>Categories</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },
  header: { 
    paddingTop: 50, 
    paddingBottom: 15, 
    backgroundColor: '#fff', 
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: '#ECECEC'
  },
  headerTitle: { 
    fontSize: 26,
    fontWeight: '700',
    color: '#111',
    textShadowColor: 'rgba(0,0,0,0.15)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
    letterSpacing: 0.5
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    width: '92%',
  },
  searchInput: { 
    backgroundColor: '#F0F1F5', 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    borderRadius: 12, 
    fontSize: 16,
    color: '#111'
  },
  refreshBtn: {
    marginLeft: 8,
    backgroundColor: '#E5E5EA',
    padding: 10,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  grid: { paddingHorizontal: 8, paddingBottom: 100 },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    margin: 8,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  image: { width: 90, height: 90, borderRadius: 10, marginBottom: 8, backgroundColor: '#fafafa' },
  imagePlaceholder: { justifyContent: 'center', alignItems: 'center', backgroundColor: '#E5E5EA' },
  name: { fontSize: 15, fontWeight: '600', color: '#111', textAlign: 'center' },
  price: { fontSize: 14, color: '#28a745', marginTop: 4 },
  stock: { fontSize: 13, color: '#666', marginTop: 2 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 80,
    backgroundColor: '#007AFF',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4
  },
  bottomMenu: { 
    flexDirection: 'row', 
    justifyContent: 'space-around', 
    paddingVertical: 10, 
    borderTopWidth: 1, 
    borderColor: '#e5e5ea', 
    backgroundColor: '#fff'
  },
  menuItem: { alignItems: 'center' },
  menuText: { fontSize: 13, fontWeight: '500', color: '#007AFF', marginTop: 4 },
  noResult: { textAlign: 'center', color: '#999', marginTop: 30, fontSize: 16 },
  errorText: { textAlign: 'center', color: '#FF3B30', marginTop: 30, fontSize: 16, fontWeight: '500' }
});
