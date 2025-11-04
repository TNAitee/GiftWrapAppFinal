import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function Welcome() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>GiftWrap</Text>

      <TouchableOpacity style={styles.button} onPress={() => router.push('/login')}>
        <Text style={styles.buttonText}>I have an account</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={() => router.push('/register')}>
        <Text style={styles.buttonText}>Create an account</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#D50000', justifyContent: 'center', alignItems: 'center' },
    title: { fontSize: 36, fontWeight: 'bold', color: 'white', marginBottom: 40 },
    button: { backgroundColor: '#fff0e6', padding: 16, borderRadius: 30, width: '70%', marginBottom: 16 },
    buttonText: { color: '#e63946', fontSize: 16, fontWeight: 'bold', textAlign: 'center' }
});