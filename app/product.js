
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { db } from '../firebase';

const wrappingImage = require('./maomao - Copy.jpeg');

export default function ProductScreen() {
  const router = useRouter();
  const { category, id } = useLocalSearchParams();
  const [products, setProducts] = useState([]);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const fetchProduct = async () => {
        setLoading(true);
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() });
        }
        setLoading(false);
      };
      fetchProduct();
    } else {
      const fetchProducts = async () => {
        setLoading(true);
        let q = collection(db, 'products');
        if (category) {
          q = query(collection(db, 'products'), where('category', '==', category));
        }
        const querySnapshot = await getDocs(q);
        setProducts(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      };
      fetchProducts();
    }
  }, [category, id]);

  const handleAddToCart = (item) => {
    router.push({
      pathname: '/cart',
      params: {
        name: item.name,
        price: item.price,
        qty: '1',
      },
    });
  };

  if (id) {
    if (loading) {
      return (
        <View style={styles.container}>
          <Text style={{ color: '#fff', marginTop: 20 }}>Loading...</Text>
        </View>
      );
    }
    if (!product) {
      return (
        <View style={styles.container}>
          <Text style={{ color: '#fff', marginTop: 20 }}>Product not found.</Text>
        </View>
      );
    }
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>{'< Back'}</Text>
        </TouchableOpacity>
        <Text style={styles.appTitle}>GiftWrap</Text>
        <View style={styles.productDetail}>
          <Image source={{ uri: product.picture }} style={styles.productDetailImage} />
          <Text style={styles.productDetailName}>{product.name}</Text>
          <Text style={styles.productDetailPrice}>{product.price} BDT</Text>
          <Text style={styles.productDetailCategory}>Category: {product.category}</Text>
          <Text style={styles.productDetailDescription}>{product.description}</Text>
          <TouchableOpacity style={styles.button} onPress={() => handleAddToCart(product)}>
            <Text style={styles.buttonText}>Add to Cart</Text>
          </TouchableOpacity>
        </View>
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
      </View>
    );
  }

  const renderProduct = ({ item }) => (
    <View style={styles.productCard}>
      <Image source={{ uri: item.picture }} style={styles.productImage} />
      <Text style={styles.productName}>{item.name}</Text>
      <Text style={styles.productPrice}>{item.price} BDT</Text>
      <Text style={styles.productCategory}>Category: {item.category}</Text>
      <TouchableOpacity style={styles.button} onPress={() => handleAddToCart(item)}>
        <Text style={styles.buttonText}>Add to Cart</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Text style={styles.backText}>{'< Back'}</Text>
      </TouchableOpacity>
      <Text style={styles.appTitle}>GiftWrap</Text>
      <Text style={styles.categoryTitle}>{category ? `Category: ${category}` : 'All Products'}</Text>
      {loading ? (
        <Text style={{ color: '#fff', marginTop: 20 }}>Loading...</Text>
      ) : (
        <FlatList
          data={products}
          keyExtractor={item => item.id}
          renderItem={renderProduct}
          contentContainerStyle={styles.listContent}
        />
      )}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#D50000',
    paddingTop: 0,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    top: 30,
    left: 20,
    zIndex: 1,
  },
  backText: {
    color: 'white',
    marginLeft: 6,
    fontSize: 16,
  },
  appTitle: {
    fontSize: 28,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 60,
    marginBottom: 10,
  },
  categoryTitle: {
    fontSize: 18,
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
  },
  listContent: {
    paddingBottom: 120,
    paddingHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  productDetail: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
    marginBottom: 30,
    width: '100%',
  },
  productDetailImage: {
    width: 150,
    height: 150,
    borderRadius: 8,
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  productDetailName: {
    fontWeight: 'bold',
    color: '#FFF3E0',
    fontSize: 22,
    textAlign: 'center',
    marginBottom: 6,
  },
  productDetailPrice: {
    color: '#FFF3E0',
    marginTop: 5,
    fontSize: 18,
    textAlign: 'center',
  },
  productDetailCategory: {
    fontSize: 15,
    color: '#FFF3E0',
    marginBottom: 10,
    textAlign: 'center',
  },
  productDetailDescription: {
    fontSize: 15,
    color: '#FFF3E0',
    marginBottom: 16,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  button: {
    backgroundColor: '#FFF3E0',
    padding: 10,
    width: '90%',
    borderRadius: 10,
    marginTop: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D50000',
  },
  buttonText: {
    color: '#D50000',
    fontWeight: 'bold',
    fontSize: 15,
  },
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
