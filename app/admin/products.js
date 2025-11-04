
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { addDoc, collection, deleteDoc, doc, getDocs, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Image, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { db } from '../../firebase';


export default function AdminProducts() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [picture, setPicture] = useState('');
  const [category, setCategory] = useState('');
  const [filters, setFilters] = useState([]);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Fetch products
  const fetchProducts = async () => {
    const querySnapshot = await getDocs(collection(db, 'products'));
    setProducts(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    fetchProducts();
    // fetch filters for category picker
    const fetchFilters = async () => {
      try {
        const snap = await getDocs(collection(db, 'filters'));
        setFilters(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (_) {
        setFilters([]);
      }
    };
    fetchFilters();
  }, []);

  // Add or update product
  const handleSave = async () => {
    if (!name || !price || !picture || !category) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    // require the category to be one of the existing filters
    const categoryExists = filters.some(f => f.name === category);
    if (!categoryExists) {
      Alert.alert('Error', 'Please select a category from the available filters');
      return;
    }
    if (editingId) {
      await updateDoc(doc(db, 'products', editingId), {
        name, price: Number(price), picture, category
      });
      setEditingId(null);
    } else {
      await addDoc(collection(db, 'products'), {
        name, price: Number(price), picture, category
      });
    }
    setName(''); setPrice(''); setPicture(''); setCategory('');
    fetchProducts();
  };

  // Image picker removed - use Picture URL input to set the product image

  // Edit product
  const handleEdit = (product) => {
    setEditingId(product.id);
    setName(product.name);
    setPrice(product.price.toString());
    setPicture(product.picture);
    setCategory(product.category);
  };

  // Delete product
  const handleDelete = async (id) => {
    await deleteDoc(doc(db, 'products', id));
    fetchProducts();
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.push('/admin/dashboard')}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="arrow-back" size={22} color="#D50000" />
            <Text style={styles.backText}>Back</Text>
          </View>
        </TouchableOpacity>
      </View>
      <Text style={styles.title}>Manage Products</Text>
      <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Price" value={price} onChangeText={setPrice} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Picture URL" value={picture} onChangeText={setPicture} />
      {picture ? (
        <View style={{ marginBottom: 12 }}>
          <Image source={{ uri: picture }} style={{ width: 80, height: 80, borderRadius: 8 }} />
        </View>
      ) : null}
      {/* Category selector: choose from existing filters or enter a new category */}
      <TouchableOpacity style={[styles.input, styles.pickerButton]} onPress={() => setShowCategoryPicker(true)}>
        <Text style={{ color: category ? '#000' : '#999' }}>{category || 'Select category'}</Text>
      </TouchableOpacity>

      {/* Category picker modal */}
      <Modal visible={showCategoryPicker} animationType="slide" transparent={true} onRequestClose={() => setShowCategoryPicker(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Choose category</Text>
            <FlatList
              data={filters}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.filterRow} onPress={() => { setCategory(item.name); setShowCategoryPicker(false); }}>
                  <Text style={styles.filterText}>{item.name}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={{ textAlign: 'center', color: '#666' }}>No filters available</Text>}
            />
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowCategoryPicker(false)}>
              <Text style={{ color: '#fff', textAlign: 'center' }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>{editingId ? 'Update' : 'Add'} Product</Text>
      </TouchableOpacity>
      <FlatList
        data={products}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.product}>
            <Image source={{ uri: item.picture }} style={styles.image} />
            <View style={{ flex: 1 }}>
              <Text style={styles.productName}>{item.name}</Text>
              <Text>Price: {item.price} BDT</Text>
              <Text>Category: {item.category}</Text>
            </View>
            <TouchableOpacity onPress={() => handleEdit(item)} style={styles.editBtn}>
              <Text style={{ color: 'white' }}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
              <Text style={{ color: 'white' }}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0,
    marginTop: 10,
  },
  backButton: undefined,
  backText: {
    color: '#D50000',
    marginLeft: 4,
    fontSize: 16,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 18,
    marginTop: 10,
    color: '#D50000',
  },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 8 },
  button: { backgroundColor: '#D50000', padding: 12, borderRadius: 30, marginBottom: 16 },
  buttonText: { color: '#fff', fontWeight: 'bold', textAlign: 'center' },
  product: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, backgroundColor: '#f9f9f9', borderRadius: 8, padding: 8 },
  image: { width: 60, height: 60, borderRadius: 8, marginRight: 10 },
  productName: { fontWeight: 'bold', fontSize: 16 },
  editBtn: { marginHorizontal: 8, padding: 6, backgroundColor: '#e63946', borderRadius: 6 },
  deleteBtn: { padding: 6, backgroundColor: '#e63946', borderRadius: 6 },
  pickerButton: {
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D50000',
    marginBottom: 12,
    textAlign: 'center',
  },
  filterRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterText: { fontSize: 16 },
  closeBtn: { backgroundColor: '#D50000', padding: 10, borderRadius: 8, marginTop: 12 },
});