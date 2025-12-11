import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { Folder, Home, Package } from "lucide-react-native";
import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const AddScreen: React.FC = () => {
  const navigation = useNavigation();

  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [color, setColor] = useState('');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const API_URL = 'http://nindam.sytes.net:3298/api/products';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleAdd = async () => {
    if (!id.trim() || Number(id) <= 0) {
      Alert.alert('กรุณากรอก ID เป็นตัวเลขมากกว่า 0');
      return;
    }
    if (!name.trim() || !price.trim()) {
      Alert.alert('กรอกข้อมูล Name และ Price ด้วย');
      return;
    }

    const parsedId = Number(id);
    const parsedPrice = Number(price);
    const parsedStock = stock.trim() ? Number(stock) : 0;

    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      Alert.alert('กรุณากรอก Price เป็นตัวเลขมากกว่า 0');
      return;
    }
    if (isNaN(parsedStock) || parsedStock < 0) {
      Alert.alert('กรุณากรอก Stock เป็นตัวเลข 0 ขึ้นไป');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('id', parsedId.toString());
      formData.append('name', name.trim());
      formData.append('price', parsedPrice.toString());
      formData.append('color', color.trim());
      formData.append('stock', parsedStock.toString());
      if (image) formData.append('image', image, image.name);

      const response = await axios.post(API_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.status === 201 && response.data.success) {
        Alert.alert('บันทึกสำเร็จ', `ID สินค้า: ${response.data.productId}`);
        setId(''); setName(''); setPrice(''); setColor(''); setStock(''); setImage(null); setPreview(null);
      } else {
        Alert.alert('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้');
      }
    } catch (error: any) {
      console.error('Add Product Error:', error.response || error.message);
      Alert.alert('เกิดข้อผิดพลาด', error.response?.data?.error || 'ไม่สามารถเชื่อมต่อ API ได้');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
  <Text style={styles.headerTitle}>เพิ่มข้อมูลสินค้า</Text>

  <TextInput style={styles.input} placeholder="ID สินค้า" value={id} onChangeText={setId} keyboardType="numeric" />
  <TextInput style={styles.input} placeholder="ชื่อสินค้า" value={name} onChangeText={setName} />
  <TextInput style={styles.input} placeholder="ราคา" value={price} onChangeText={setPrice} keyboardType="numeric" />
  <TextInput style={styles.input} placeholder="สี" value={color} onChangeText={setColor} />
  <TextInput style={styles.input} placeholder="จำนวน" value={stock} onChangeText={setStock} keyboardType="numeric" />

        {/* ปุ่มเลือกไฟล์ (ใช้บนเว็บ) */}
        <input type="file" accept="image/*" onChange={handleFileChange} style={styles.fileInput} />
        {preview && (
          <Image source={{ uri: preview }} style={styles.previewImage} />
        )}

        <TouchableOpacity style={styles.button} onPress={handleAdd}>
          <Text style={styles.buttonText}>บันทึก</Text>
        </TouchableOpacity>
      </ScrollView>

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
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },
  scrollContainer: { padding: 16, paddingBottom: 120 }, // space for bottom menu
  title: { fontSize: 24, fontWeight: '700', marginBottom: 20, color: '#111', textAlign: 'center' },
  headerTitle: {
  fontSize: 28,                   // ตัวใหญ่กำลังดี
  fontWeight: '800',              // หนา
  color: '#007AFF',               // น้ำเงินธีม iOS
  textAlign: 'center',
  marginBottom: 25,
  letterSpacing: 1,
  textShadowColor: 'rgba(0,0,0,0.2)', // เพิ่มเงาเล็กน้อย
  textShadowOffset: { width: 0, height: 2 },
  textShadowRadius: 4,
  textTransform: 'uppercase',     // ตัวพิมพ์ใหญ่ทั้งหมด
},



  input: {
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ECECEC',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1
  },

  fileInput: { marginBottom: 15, fontSize: 16 },
  previewImage: { width: 220, height: 220, marginBottom: 15, borderRadius: 12, borderWidth: 1, borderColor: '#ddd', alignSelf: 'center' },

  button: { backgroundColor: '#007AFF', paddingVertical: 14, borderRadius: 14, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },

  bottomMenu: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: '#e5e5ea',
    backgroundColor: '#fff',
    position: 'absolute',
    bottom: 0,
    width: '100%'
  },
  menuItem: { alignItems: 'center' },
  menuText: { fontSize: 13, fontWeight: '500', color: '#007AFF', marginTop: 4 },
});

export default AddScreen;
