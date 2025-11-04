import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function Cart() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Cart will be loaded once auth is initialized and a user is present
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [cart, setCart] = useState([]);

  const [selected, setSelected] = useState([]);

  // Initialize Firebase auth listener
  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load cart from localStorage for signed-in user once auth is ready
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setCart([]);
      return;
    }
    try {
      const key = `cart_${user.uid}`;
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = window.localStorage.getItem(key);
        if (stored) setCart(JSON.parse(stored));
        else setCart([]);
      }
    } catch (_) {
      setCart([]);
    }
  }, [authReady, user]);

  // Handle incoming add-to-cart params. Wait for auth to initialize first.
  useEffect(() => {
    if (!authReady) return; // wait until we know whether user is signed in
    if (params.name && params.price) {
      if (!user) {
        // Require sign-in: navigate to login (deferred)
        setTimeout(() => { try { router.push('/login'); } catch (_) {} }, 0);
        return;
      }
      
      console.log('Adding item to cart:', params); // Debug log

      setCart(prevCart => {
        const idx = prevCart.findIndex(
          item => item.name === params.name && item.price === parseInt(params.price)
        );
        if (idx !== -1) {
          const updated = [...prevCart];
          updated[idx].qty += params.qty ? parseInt(params.qty) : 1;
          return updated;
        } else {
          return [
            ...prevCart,
            {
              name: params.name,
              price: parseInt(params.price),
              qty: params.qty ? parseInt(params.qty) : 1,
            },
          ];
        }
      });
    }
  }, [authReady, user, params.name, params.price, params.qty, router]);

  useEffect(() => {
    setSelected(sel => cart.map((_, idx) => sel[idx] ?? false));
  }, [cart]);

  // Persist cart to per-user key when user is signed in
  useEffect(() => {
    if (!user) return; // nothing to persist for guests
    try {
      const key = `cart_${user.uid}`;
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, JSON.stringify(cart));
      }
    } catch (_) {}
  }, [cart, user]);

  const updateQty = (index, change) => {
    setCart(prevCart => {
      const newCart = [...prevCart];
      newCart[index].qty += change;
      if (newCart[index].qty < 1) {
        newCart.splice(index, 1);
      }
      return newCart;
    });
  };

  const toggleSelect = (index) => {
    setSelected(prev => {
      const updated = [...prev];
      updated[index] = !updated[index];
      return updated;
    });
  };

  const handleCheckout = () => {
    const checkedItems = cart.filter((item, idx) => selected[idx]);
    router.push({
      pathname: '/purchase',
      params: { cart: JSON.stringify(checkedItems) },
    });
  };

  return (
    <View style={styles.wrapper}>

      <ScrollView style={styles.container}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backWrapper}>
          <Text style={styles.backText}>{'< Back'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>My Cart</Text>

        {cart.map((item, index) => (
          <View key={index} style={styles.itemBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={[styles.itemName, { flex: 1 }]} numberOfLines={2}>{item.name}</Text>
                  <View style={{ width: 44, alignItems: 'center', justifyContent: 'center' }}>
                    <Pressable
                      onPress={() => toggleSelect(index)}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 6,
                        borderWidth: 2,
                        // always show a red border for easier identification
                        borderColor: '#d0021b',
                        backgroundColor: selected[index] ? '#d0021b' : '#fff',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {selected[index] && (
                        <Ionicons name="checkmark" size={16} color="#fff" />
                      )}
                    </Pressable>
                  </View>
                </View>
            <Text style={styles.price}>{item.price} BDT</Text>

            <View style={styles.qtyRow}>
              <TouchableOpacity onPress={() => updateQty(index, -1)}>
                <Text style={styles.qtyBtn}>-</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{item.qty}</Text>
              <TouchableOpacity onPress={() => updateQty(index, 1)}>
                <Text style={styles.qtyBtn}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {cart.length > 0 && (
          <TouchableOpacity style={styles.button} onPress={handleCheckout}>
            <Text style={styles.buttonText}>Check Out</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <View style={styles.nav}>
        <TouchableOpacity onPress={() => router.push('/homepage')}>
          <Ionicons name="home" size={28} color="#808080" />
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

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#d0021b' },
  backWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
    padding: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  backText: { color: '#fff', fontSize: 16, marginLeft: 6 },
  container: { paddingTop: 100, paddingHorizontal: 20, paddingBottom: 120 },
  title: {
    fontSize: 24,
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  itemBox: {
    backgroundColor: '#FFF3E0',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  itemName: { fontWeight: '600', fontSize: 16 },
  price: { fontWeight: 'bold', marginTop: 5, color: '#555' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 10 },
  qtyBtn: { fontSize: 20, fontWeight: 'bold', paddingHorizontal: 10, color: '#d0021b' },
  qtyValue: { fontSize: 16, fontWeight: '600' },
  button: {
    backgroundColor: '#FFF3E0',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },
  buttonText: { color: '#d0021b', textAlign: 'center', fontWeight: 'bold', fontSize: 16 },
  nav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: '#ccc',
  },
});
