import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, getDocs } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { db } from '../firebase';

export default function HomeScreen() {
  const [selectedOccasion, setSelectedOccasion] = useState('All');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState(['All']);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // ✅ Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const querySnapshot = await getDocs(collection(db, 'products'));
        setProducts(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error('Error fetching products:', error);
      }
      setLoading(false);
    };
    fetchProducts();
  }, []);


  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'filters'));
        const fetchedFilters = snapshot.docs.map(doc => doc.data().name).filter(Boolean);
        const defaultFilters = ['All', 'Wedding', 'Birthday', 'Anniversary', 'Farewell'];
        const merged = [...new Set([...defaultFilters, ...fetchedFilters.map(f => f.charAt(0).toUpperCase() + f.slice(1))])];
        setFilters(merged);
      } catch (error) {
        console.error('Error fetching filters:', error);
      }
    };
    fetchFilters();
  }, []);


  const filteredProducts = products.filter((item) => {
    const matchesOccasion =
      selectedOccasion === 'All' || (item.category && item.category.toLowerCase() === selectedOccasion.toLowerCase());
    const matchesSearch = item.name
      ?.toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesOccasion && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.wrapper}>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.logo}>GiftWrap</Text>
        </View>

        <TextInput
          style={styles.search}
          placeholder="Search here"
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {/* 🔽 Formal Filter Dropdown */}
        <TouchableOpacity
          style={styles.dropdown}
          onPress={() => setDropdownOpen(!dropdownOpen)}
        >
          <View style={{ width: '100%', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={styles.dropdownButtonText}>{selectedOccasion}</Text>
            <Ionicons name={dropdownOpen ? 'chevron-up' : 'chevron-down'} size={18} color="#333" style={{ position: 'absolute', right: 12 }} />
          </View>
        </TouchableOpacity>

        {dropdownOpen && (
          <View style={styles.dropdownList}>
            {filters.map((item) => (
              <TouchableOpacity
                key={item}
                style={[styles.dropdownItem, selectedOccasion === item && styles.dropdownItemSelected]}
                onPress={() => {
                  setSelectedOccasion(item);
                  setDropdownOpen(false);
                }}
              >
                <Text style={[styles.dropdownItemText, selectedOccasion === item && styles.dropdownItemTextSelected]}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.sectionTitle}>Trending now</Text>
        <View style={styles.grid}>
          {loading ? (
            <Text style={{ color: '#fff', marginTop: 20 }}>Loading...</Text>
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((item, index) => (
              <TouchableOpacity
                key={item.id || index}
                style={styles.card}
                onPress={() =>
                  router.push({ pathname: '/product', params: { id: item.id } })
                }
              >
                {item.picture ? (
                  <Image
                    source={{ uri: item.picture }}
                    style={{
                      width: '100%',
                      height: 100,
                      borderRadius: 8,
                      marginBottom: 8,
                    }}
                  />
                ) : null}
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardPrice}>{item.price} BDT</Text>
                <Text style={{ color: '#888', fontSize: 12 }}>
                  {item.category}
                </Text>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={{ color: '#fff', marginTop: 20 }}>No products found</Text>
          )}
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.nav}>
        <TouchableOpacity onPress={() => router.push('/homepage')}>
          <Ionicons name="home" size={28} color="#D50000" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/cart')}>
          <Ionicons name="cart" size={28} color="gray" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/profile')}>
          <Ionicons name="person" size={28} color="gray" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

//Styles
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#D50000',
  },
  container: {
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 120 : 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: { color: 'white', fontSize: 28, fontWeight: 'bold' },
  search: {
    backgroundColor: '#FFF3E0',
    padding: 10,
    borderRadius: 15,
    marginVertical: 15,
    color: '#000',
  },
  dropdown: {
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ffd0b8',
    marginTop: 12,
    marginBottom: 0, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  dropdownList: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    marginTop: 0, 
  },
  dropdownItem: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f2f2f2',
  },
  dropdownItemSelected: {
    backgroundColor: '#FFF7F3',
  },
  dropdownItemText: {
    color: '#333',
  },
  dropdownItemTextSelected: {
    color: '#D50000',
    fontWeight: '700',
  },
  dropdownButtonText: {
    color: '#333',
    fontWeight: '600',
    fontSize: 16,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#FFF3E0',
    borderWidth: 1,
    borderColor: '#ffd0b8',
    marginRight: 8,
  },
  chipSelected: {
    backgroundColor: '#fff',
    borderColor: '#fff'
  },
  chipText: {
    color: '#6b2a11',
    fontWeight: '600'
  },
  chipTextSelected: {
    color: '#D50000'
  },
  sectionTitle: { color: 'white', fontSize: 20, marginVertical: 10 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: '#FFF3E0',
    padding: 10,
    borderRadius: 10,
    width: '48%',
    marginVertical: 5,
  },
  cardTitle: { fontWeight: 'bold' },
  cardPrice: { color: 'gray', marginTop: 5 },
  nav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    borderTopWidth: 1,
    borderColor: '#ddd',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
});
