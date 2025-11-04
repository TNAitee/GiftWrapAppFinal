import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { addDoc, collection, deleteDoc, doc, getDocs } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { db } from '../../firebase';

export default function AdminFilters() {
  const router = useRouter();
  const [filters, setFilters] = useState([]);
  const [filterName, setFilterName] = useState('');

  // Fetch filters
  const fetchFilters = async () => {
    const querySnapshot = await getDocs(collection(db, 'filters'));
    setFilters(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    fetchFilters();
  }, []);

  // Add filter
  const handleAdd = async () => {
    if (!filterName.trim()) {
      Alert.alert('Error', 'Please enter a filter name');
      return;
    }
    await addDoc(collection(db, 'filters'), { name: filterName.trim() });
    setFilterName('');
    fetchFilters();
  };

  // Delete filter
  const handleDelete = async (id) => {
    await deleteDoc(doc(db, 'filters', id));
    fetchFilters();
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
      <Text style={styles.title}>Manage Filters</Text>
      <TextInput
        style={styles.input}
        placeholder="New Filter Name"
        value={filterName}
        onChangeText={setFilterName}
      />
      <TouchableOpacity style={styles.button} onPress={handleAdd}>
        <Text style={styles.buttonText}>Add Filter</Text>
      </TouchableOpacity>
      <FlatList
        data={filters}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.filterItem}>
            <Text style={styles.filterName}>{item.name}</Text>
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
  backText: {
    color: '#D50000',
    marginLeft: 4,
    fontSize: 16,
    fontWeight: 'bold',
  },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16, textAlign: 'center', color: '#D50000', marginTop: 10 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 8 },
  button: { backgroundColor: '#D50000', padding: 12, borderRadius: 30, marginBottom: 16 },
  buttonText: { color: '#fff', fontWeight: 'bold', textAlign: 'center' },
  filterItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, backgroundColor: '#f9f9f9', borderRadius: 8, padding: 8 },
  filterName: { flex: 1, fontSize: 16 },
  deleteBtn: { padding: 6, backgroundColor: '#e63946', borderRadius: 6 }
});