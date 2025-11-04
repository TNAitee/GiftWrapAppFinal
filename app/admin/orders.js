import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, doc, getDocs, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { db } from '../../firebase';

export default function AdminOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'delivered', 'undelivered'

  // Sort and filter orders based on delivery status
  const sortedOrders = [...orders].sort((a, b) => {
    const timeA = a.createdAt?.seconds || 0;
    const timeB = b.createdAt?.seconds || 0;
    return timeB - timeA;
  });

  const filteredOrders = sortedOrders.filter(order => {
    if (filter === 'all') return true;
    if (filter === 'delivered') return order.delivered === true;
    if (filter === 'undelivered') return !order.delivered; // This will catch both false and undefined
    return true;
  });

  // Fetch orders
  const fetchOrders = async () => {
    const querySnapshot = await getDocs(collection(db, 'orders'));
    setOrders(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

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
      <Text style={styles.title}>All Orders</Text>
      
      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        <TouchableOpacity 
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]} 
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterButtonText, filter === 'all' && styles.filterButtonTextActive]}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterButton, filter === 'delivered' && styles.filterButtonActive]} 
          onPress={() => setFilter('delivered')}
        >
          <Text style={[styles.filterButtonText, filter === 'delivered' && styles.filterButtonTextActive]}>Delivered</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterButton, filter === 'undelivered' && styles.filterButtonActive]} 
          onPress={() => setFilter('undelivered')}
        >
          <Text style={[styles.filterButtonText, filter === 'undelivered' && styles.filterButtonTextActive]}>Pending</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredOrders}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.orderItem}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text style={styles.orderDate}>
                {item.createdAt ? new Date(item.createdAt.seconds * 1000).toLocaleString() : 'N/A'}
              </Text>
              <TouchableOpacity onPress={async () => {
                try {
                  const newVal = !item.delivered;
                  await updateDoc(doc(db, 'orders', item.id), { delivered: newVal });
                  setOrders(prev => prev.map(o => o.id === item.id ? { ...o, delivered: newVal } : o));
                } catch (error) {
                  console.error('Error updating delivery status:', error);
                }
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name={item.delivered ? 'checkbox' : 'square-outline'} size={20} color={item.delivered ? '#2e7d32' : '#555'} />
                  <Text style={{ marginLeft: 8, color: item.delivered ? '#2e7d32' : '#555' }}>{item.delivered ? 'Delivered' : 'Mark Delivered'}</Text>
                </View>
              </TouchableOpacity>
            </View>
            {/* Sender Details */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Sender Details</Text>
              <Text style={styles.orderText}>Email: {item.userEmail || 'N/A'}</Text>
            </View>

            {/* Receiver Details */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Receiver Details</Text>
              <Text style={styles.orderText}>Name: {item.receiver || 'N/A'}</Text>
              <Text style={styles.orderText}>Address: {item.address || 'N/A'}</Text>
              <Text style={styles.orderText}>Phone: {item.phone || 'N/A'}</Text>
              {item.note && <Text style={styles.orderText}>Note: {item.note}</Text>}
            </View>

            {/* Order Details */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Order Details</Text>
              <Text style={styles.orderText}>Payment Method: {item.payment || 'N/A'}</Text>
              <Text style={styles.orderText}>Total Amount: {item.total || 'N/A'} BDT</Text>
              <Text style={styles.orderText}>Products:</Text>
              {Array.isArray(item.products) && item.products.map((p, index) => (
                <Text key={index} style={styles.productText}>
                  • {p.name} × {p.qty || 1} ({(p.price * (p.qty || 1))} BDT)
                </Text>
              ))}
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 16, 
    backgroundColor: '#fff' 
  },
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
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 16, 
    textAlign: 'center', 
    color: '#D50000', 
    marginTop: 10 
  },
  orderItem: { 
    marginBottom: 16, 
    backgroundColor: '#f9f9f9', 
    borderRadius: 8, 
    padding: 12,
    borderWidth: 1,
    borderColor: '#D50000'
  },
  orderDate: { 
    fontWeight: 'bold', 
    color: '#D50000',
    fontSize: 14
  },
  orderText: { 
    fontSize: 14, 
    color: '#333', 
    marginBottom: 4 
  },
  sectionContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D50000',
    marginBottom: 8,
  },
  productText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
    marginLeft: 8,
  },
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 10,
    marginBottom: 16,
    gap: 12
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#D50000',
    flex: 1,
    maxWidth: 110,
    alignItems: 'center'
  },
  filterButtonActive: {
    backgroundColor: '#D50000',
  },
  filterButtonText: {
    color: '#D50000',
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: '#fff',
  }
});