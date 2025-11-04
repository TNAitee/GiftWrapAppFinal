import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getAuth } from 'firebase/auth';
import { addDoc, collection, getDocs, query, serverTimestamp, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { db } from '../firebase';

  const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#d0021b' },
  // Make container flex:1 so ScrollView can fill available height on Android
  container: { flex: 1, paddingTop: 100, paddingHorizontal: 20, paddingBottom: 120 },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#fff', textAlign: 'center' },
    input: { backgroundColor: '#FFF3E0', borderRadius: 8, padding: 12, marginBottom: 12, color: '#000' },
    button: { backgroundColor: '#FFF3E0', borderRadius: 8, padding: 16, alignItems: 'center', marginTop: 16 },
    buttonText: { color: '#d0021b', fontWeight: 'bold', fontSize: 16 },
    link: { color: '#FFF3E0', marginBottom: 12, textDecorationLine: 'underline', textAlign: 'center' },
    box: {
      backgroundColor: '#FFF3E0',
      borderRadius: 12,
      padding: 14,
      marginBottom: 18,
      borderWidth: 1,
      borderColor: '#FFF3E0',
      shadowColor: '#000',
      shadowOpacity: 0.04,
      shadowRadius: 4,
      elevation: 2
    },
    itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderColor: '#F8D9B6' },
    itemName: { flex: 1.6, color: '#333', fontSize: 15, paddingRight: 8 },
    itemSubtotal: { width: 100, textAlign: 'right', fontWeight: '700', color: '#D50000' },
    headerRow: { flexDirection: 'row', paddingBottom: 6, borderBottomWidth: 1, borderColor: '#F8D9B6', marginBottom: 6, alignItems: 'center', justifyContent: 'space-between' },
    headerProduct: { flex: 1.6, fontWeight: '700', color: '#D50000' },
    headerQty: { width: 64, fontWeight: '700', color: '#D50000', textAlign: 'center' },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
    totalLabel: { fontWeight: '700', color: '#D50000' },
    totalAmount: { fontWeight: '900', color: '#D50000' },
    backWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'transparent',
      padding: 6,
      borderRadius: 8,
      marginBottom: 12,
    },
    backText: { color: '#fff', fontSize: 16, marginLeft: 6 },
    qtyBtn: {
      width: 28,
      height: 28,
      borderRadius: 6,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: '#ccc',
      marginHorizontal: 6,
      backgroundColor: '#FFF3E0'
    },
    qtyValue: { minWidth: 28, textAlign: 'center', color: '#000' },
    nav: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'center',
      backgroundColor: '#fff',
      padding: 12,
      borderTopWidth: 1,
      borderColor: '#eee',
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0
    },
    paymentDropdown: {
      backgroundColor: '#FFF3E0',
      padding: 12,
      borderRadius: 12,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#ffd0b8',
      marginTop: 8,
      marginBottom: 12,
    },
    paymentList: {
      backgroundColor: '#fff',
      borderRadius: 10,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: '#eee',
      overflow: 'hidden',
      marginTop: 0,
    },
    paymentItem: {
      backgroundColor: '#fff',
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderBottomWidth: 1,
      borderBottomColor: '#f2f2f2',
    },
    paymentItemSelected: {
      backgroundColor: '#FFF7F3',
    },
    paymentItemText: {
      color: '#333',
    },
    paymentItemTextSelected: {
      color: '#D50000',
      fontWeight: '700',
    },
    paymentButtonText: {
      color: '#333',
      fontWeight: '600',
      fontSize: 16,
    },
  });

  export default function PurchaseScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const cartParam = params?.cart;

    const [receiver, setReceiver] = useState('');
    const [address, setAddress] = useState('');
    const [phone, setPhone] = useState('');
    const [note, setNote] = useState('');
    const [payment, setPayment] = useState('Payment');
    const [paymentDropdownOpen, setPaymentDropdownOpen] = useState(false);
    const [purchasedItems, setPurchasedItems] = useState([]);
    const [showBreakdown, setShowBreakdown] = useState(false);
    const [showOrderModal, setShowOrderModal] = useState(false);

    useEffect(() => {
      try {
        if (cartParam) {
          const parsed = JSON.parse(cartParam);
          if (Array.isArray(parsed)) {
            setPurchasedItems(parsed);
            return;
          }
        }
      } catch (_) {}

      (async () => {
        try {
          const auth = getAuth();
          const user = auth.currentUser;
          if (!user) {
            setPurchasedItems([]);
            return;
          }

         
          const qById = query(collection(db, 'cart'), where('userId', '==', user.uid), where('selected', '==', true));
          const qByEmail = query(collection(db, 'cart'), where('userEmail', '==', (user.email || '')), where('selected', '==', true));
          const [snapById, snapByEmail] = await Promise.all([getDocs(qById), getDocs(qByEmail)]);

          const itemsById = [];
          snapById.forEach(doc => {
            const data = doc.data();
            if (Array.isArray(data.items)) itemsById.push(...data.items);
          });

          const itemsByEmail = [];
          snapByEmail.forEach(doc => {
            const data = doc.data();
            if (Array.isArray(data.items)) itemsByEmail.push(...data.items);
          });

          const map = new Map();
          itemsByEmail.forEach(it => map.set(`${it.name}__${it.price}`, it));
          itemsById.forEach(it => map.set(`${it.name}__${it.price}`, it));
          const mergedItems = Array.from(map.values());
          setPurchasedItems(mergedItems);
        } catch (_) {
          setPurchasedItems([]);
        }
      })();
    }, [cartParam]);

    const updateQty = (index, change) => {
      setPurchasedItems(prev => {
        const next = [...prev];
        const currentQty = Number(next[index]?.qty) || 1;
        const newQty = currentQty + change;
        if (newQty < 1) next.splice(index, 1);
        else next[index] = { ...next[index], qty: newQty };
        return next;
      });
    };

    const removeItem = (index) => {
      setPurchasedItems(prev => {
        const next = [...prev];
        next.splice(index, 1);
        return next;
      });
    };

    const formatPrice = (value) => {
      const n = Number(value) || 0;
      return n % 1 === 0 ? `${n} BDT` : `${n.toFixed(2)} BDT`;
    };

    const handlePlaceOrder = async () => {
      if (!receiver || !address || !phone || purchasedItems.length === 0) {
        alert('Please fill all required fields and add at least one product.');
        return;
      }
      if (payment === 'Payment') {
        alert('Please select a payment method.');
        return;
      }
      try {
        const auth = getAuth();
        const user = auth.currentUser;
        if (!user) {
          alert('Please sign in to place an order.');
          return;
        }
        const totalNum = purchasedItems.reduce((sum, item) => sum + ((Number(item.price) || 0) * (Number(item.qty) || 1)), 0);
        const total = Number(totalNum.toFixed(2));
        await addDoc(collection(db, 'orders'), {
          receiver,
          address,
          phone,
          note,
          payment,
          products: purchasedItems,
          total,
          createdAt: serverTimestamp(),
          userEmail: user.email || '',
          userId: user.uid || '',
        });
        setShowOrderModal(true);
      } catch (_) {
        alert('Failed to place order.');
      }
    };

    return (
      <View style={styles.wrapper}>

  <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 120, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={styles.backWrapper}>
            <Text style={styles.backText}>{'< Back'}</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Purchase Details</Text>

          <View style={styles.box}>
            <Text style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 6, color: '#D50000' }}>Selected Items</Text>
            {purchasedItems.length === 0 ? (
              <Text style={{ color: '#888' }}>No items selected from cart.</Text>
            ) : (
              <>
                <View style={styles.headerRow}>
                  <Text style={styles.headerProduct}>Product</Text>
                  <Text style={styles.headerQty}>Qty</Text>
                </View>
                {purchasedItems.map((item, idx) => {
                  const qty = Number(item.qty) || 1;
                  return (
                    <View key={idx} style={styles.itemRow}>
                      <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <TouchableOpacity onPress={() => updateQty(idx, -1)} style={styles.qtyBtn}><Text>-</Text></TouchableOpacity>
                        <Text style={styles.qtyValue}>{qty}</Text>
                        <TouchableOpacity onPress={() => updateQty(idx, 1)} style={styles.qtyBtn}><Text>+</Text></TouchableOpacity>
                        <TouchableOpacity onPress={() => removeItem(idx)} style={{ marginLeft: 8 }}>
                          <Ionicons name="trash" size={18} color="#d0021b" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total Items: {purchasedItems.reduce((sum, item) => sum + (Number(item.qty) || 1), 0)}</Text>
                  <Text style={styles.totalAmount}>{formatPrice(purchasedItems.reduce((sum, item) => sum + ((Number(item.price) || 0) * (Number(item.qty) || 1)), 0))}</Text>
                </View>
              </>
            )}
          </View>

          <TextInput style={styles.input} placeholder="Receiver name" value={receiver} onChangeText={setReceiver} />
          <TextInput style={styles.input} placeholder="Address" value={address} onChangeText={setAddress} />
          <TextInput style={styles.input} placeholder="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <TextInput style={styles.input} placeholder="Special Note" value={note} onChangeText={setNote} />
          {/* Payment method dropdown */}
          <TouchableOpacity style={styles.paymentDropdown} onPress={() => setPaymentDropdownOpen(!paymentDropdownOpen)}>
            <View style={{ width: '100%', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={styles.paymentButtonText}>{payment}</Text>
              <Ionicons name={paymentDropdownOpen ? 'chevron-up' : 'chevron-down'} size={18} color="#333" style={{ position: 'absolute', right: 12 }} />
            </View>
          </TouchableOpacity>
          {paymentDropdownOpen && (
            <View style={styles.paymentList}>
              {['Bkash', 'Nagad', 'Rocket', 'Visa Card'].map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.paymentItem, payment === m && styles.paymentItemSelected]}
                  onPress={() => { 
                    setPayment(m); 
                    setPaymentDropdownOpen(false); 
                  }}
                >
                  <Text style={[styles.paymentItemText, payment === m && styles.paymentItemTextSelected]}>
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <TouchableOpacity onPress={() => setShowBreakdown(!showBreakdown)}>
            <Text style={styles.link}>Payment Breakdown</Text>
          </TouchableOpacity>

          {showBreakdown && (
            <View style={[styles.box, { padding: 12, marginBottom: 12 }]}> 
              <Text style={{ fontWeight: 'bold', marginBottom: 8, color: '#D50000' }}>Price Breakdown</Text>

              {/* header: Product | Unit x Qty | Subtotal */}
              <View style={[styles.headerRow, { paddingVertical: 8 }]}>
                <Text style={styles.headerProduct}>Product</Text>
                <Text style={{ width: 120, textAlign: 'center', fontWeight: '700', color: '#D50000' }}>Unit × Qty</Text>
                <Text style={[styles.itemSubtotal, { width: 100, textAlign: 'right' }]}>Subtotal</Text>
              </View>

              {purchasedItems.map((item, idx) => {
                const unitPrice = Number(item.price) || 0;
                const qty = Number(item.qty) || 1;
                const subtotal = unitPrice * qty;
                return (
                  <View key={idx} style={[styles.itemRow, { paddingVertical: 10 }]}> 
                    <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>

                    <Text style={{ width: 120, textAlign: 'center', color: '#333' }}>
                      {formatPrice(unitPrice)} × {qty}
                    </Text>

                    <Text style={[styles.itemSubtotal, { width: 100, textAlign: 'right' }]}>
                      {formatPrice(subtotal)}
                    </Text>
                  </View>
                );
              })}

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalAmount}>{formatPrice(purchasedItems.reduce((sum, item) => sum + ((Number(item.price) || 0) * (Number(item.qty) || 1)), 0))}</Text>
              </View>
            </View>
          )}

          <TouchableOpacity style={styles.button} onPress={handlePlaceOrder}>
            <Text style={styles.buttonText}>Place Order</Text>
          </TouchableOpacity>
        </ScrollView>

        <Modal visible={showOrderModal} transparent animationType="slide" onRequestClose={() => setShowOrderModal(false)}>
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.4)' }}>
            <View style={{ backgroundColor: '#FFF3E0', borderRadius: 12, padding: 24, width: '85%' }}>
              <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 12, color: '#d0021b' }}>Order Placed!</Text>
              {purchasedItems.map((item, idx) => {
                const unitPrice = Number(item.price) || 0;
                const qty = Number(item.qty) || 1;
                const subtotal = unitPrice * qty;
                return (
                  <View key={idx} style={[styles.itemRow, { borderBottomWidth: 0, paddingVertical: 8 }]}>
                    <Text style={[styles.itemName, { flex: 1.3 }]} numberOfLines={2}>{item.name}</Text>

                    <Text style={{ width: 120, textAlign: 'center', color: '#333' }}>
                      {formatPrice(unitPrice)} × {qty}
                    </Text>

                    <Text style={[styles.itemSubtotal, { width: 100, textAlign: 'right' }]}>
                      {formatPrice(subtotal)}
                    </Text>
                  </View>
                );
              })}
              <View style={{ marginTop: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontWeight: '700', color: '#D50000' }}>Grand Total</Text>
                <Text style={{ fontWeight: '900', color: '#D50000' }}>{formatPrice(purchasedItems.reduce((sum, item) => sum + ((Number(item.price) || 0) * (Number(item.qty) || 1)), 0))}</Text>
              </View>
              <TouchableOpacity
                style={[styles.button, { marginTop: 24 }]}
                onPress={() => {
                  setShowOrderModal(false);
                  router.replace('/homepage');
                }}
              >
                <Text style={styles.buttonText}>Back to Home</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <View style={styles.nav}>
          <TouchableOpacity onPress={() => router.push('/homepage')}>
            <Ionicons name="home" size={28} color="gray" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/cart')}>
            <Ionicons name="cart" size={28} color="#D50000" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/profile')}>
            <Ionicons name="person" size={28} color="gray" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }
