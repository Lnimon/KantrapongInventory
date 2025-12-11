import { useNavigation } from '@react-navigation/native';
import { Edit3, Folder, Home, Package, RefreshCw, Trash2 } from "lucide-react-native";
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

export default function HomeScreen() {
  const navigation = useNavigation();
  const [products, setProducts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // modal state
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const API_URL = "http://nindam.sytes.net:3298/api/products";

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

        // ✅ เช็กสินค้าที่ stock < 5 แล้วเตือนด้วย Alert
        const lowStock = data.filter(p => Number(p.stock) < 5);
        if (lowStock.length > 0) {
          const list = lowStock.map(p => `• ${p.name} (เหลือ ${p.stock})`).join('\n');
          Alert.alert("⚠️ สินค้าใกล้หมดสต็อก", `มีสินค้าจำนวน ${lowStock.length} รายการ:\n\n${list}`);
        }
      })
      .catch(() => { setError('โหลดข้อมูลสินค้าไม่สำเร็จ'); setLoading(false); });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const confirmDelete = (id: number) => {
    setDeleteId(id);
    setConfirmVisible(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`${API_URL}/${deleteId}`, { method: "DELETE" });
      const text = await res.text();
      console.log("📡 ตอบกลับจาก API:", res.status, text);

      if (res.ok) {
        alert(`✅ ลบสำเร็จ: ID ${deleteId}`);
        fetchProducts();
      } else {
        alert(`❌ ลบไม่สำเร็จ: ${text}`);
      }
    } catch (err) {
      alert("เกิดข้อผิดพลาด ไม่สามารถเชื่อมต่อ API ได้");
    } finally {
      setConfirmVisible(false);
      setDeleteId(null);
    }
  };

  const handleEdit = (product: any) => {
    navigation.navigate('EditScreen' as never, { id: product.id } as never);
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderItem = ({ item }: { item: any }) => (
    <View
      style={[
        styles.card,
        Number(item.stock) < 5 && { backgroundColor: '#FFF8E1', borderColor: '#FFD54F', borderWidth: 1 } // ✅ การ์ดพื้นเหลืองเมื่อสต็อกต่ำ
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
          Number(item.stock) < 5 && { color: '#FF3B30', fontWeight: '700' } // ✅ ตัวแดงถ้าสต็อกน้อยกว่า 5
        ]}
      >
        Stock: {item.stock}
      </Text>

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item)}>
          <Edit3 size={18} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => confirmDelete(item.id)}>
          <Trash2 size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <SafeAreaView style={styles.header}>
        <StatusBar barStyle="dark-content" />
        <Text style={styles.headerTitle}>
          <Text style={{ color: '#007AFF', fontWeight: '800' }}>Edit</Text> Delete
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

      {/* Main Content */}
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

      {/* Modal ยืนยันการลบ */}
      <Modal
        transparent
        animationType="fade"
        visible={confirmVisible}
        onRequestClose={() => setConfirmVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>⚠️ ยืนยันการลบ</Text>
            <Text style={{ marginBottom: 20 }}>คุณแน่ใจว่าจะลบสินค้านี้หรือไม่?</Text>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setConfirmVisible(false)}>
                <Text style={styles.btnText}>ยกเลิก</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={handleDelete}>
                <Text style={styles.btnText}>ยืนยันลบ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bottom Menu */}
      <View style={styles.bottomMenu}>
        <TouchableOpacity onPress={() => navigation.navigate('index' as never)} style={styles.menuItem}>
          <Home size={22} color="#007AFF" />
          <Text style={styles.menuText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('ProductDetailScreen' as never)} style={styles.menuItem}>
          <Package size={22} color="#007AFF" />
          <Text style={styles.menuText}>Products</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('CategoriesScreen' as never)} style={styles.menuItem}>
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
  headerTitle: { fontSize: 26, fontWeight: '700', color: '#111' },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, width: '92%' },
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
  card: { flex: 1, backgroundColor: '#fff', borderRadius: 14, margin: 8, padding: 12, alignItems: 'center' },
  image: { width: 90, height: 90, borderRadius: 10, marginBottom: 8 },
  imagePlaceholder: { justifyContent: 'center', alignItems: 'center', backgroundColor: '#E5E5EA' },
  name: { fontSize: 15, fontWeight: '600', color: '#111', textAlign: 'center' },
  price: { fontSize: 14, color: '#28a745', marginTop: 4 },
  stock: { fontSize: 13, color: '#666', marginTop: 2 },
  actionRow: { flexDirection: 'row', marginTop: 10, gap: 8 },
  editBtn: { backgroundColor: '#007AFF', padding: 8, borderRadius: 8 },
  deleteBtn: { backgroundColor: '#FF3B30', padding: 8, borderRadius: 8 },

  // modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { backgroundColor: '#fff', padding: 20, borderRadius: 12, width: 280, alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 10, color: '#FF3B30' },
  modalActions: { flexDirection: 'row', gap: 10 },
  cancelBtn: { backgroundColor: '#aaa', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  confirmBtn: { backgroundColor: '#FF3B30', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '600' },

  bottomMenu: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: '#e5e5ea',
    backgroundColor: '#fff',
    position: 'absolute',
    bottom: 0,
    width: '100%'
  },
  menuItem: { alignItems: 'center' },
  menuText: { fontSize: 13, fontWeight: '500', color: '#007AFF', marginTop: 4 },
  noResult: { textAlign: 'center', color: '#999', marginTop: 30, fontSize: 16 },
  errorText: { textAlign: 'center', color: '#FF3B30', marginTop: 30, fontSize: 16, fontWeight: '500' }
});
