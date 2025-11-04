
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { Alert, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth } from '../firebase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [errors, setErrors] = useState({});
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      setErrors({ login: 'Please enter email and password' });
      return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setErrors({});
      if (isAdmin) {
        router.replace('/admin/dashboard');
      } else {
        Alert.alert('Login Successful!');
        router.replace('/homepage');
      }
    } catch (error) {
      const code = error?.code || '';
      let msg = 'Login failed. Please try again.';

      // Map common Firebase auth error codes to friendly messages.
      if (code === 'auth/invalid-email') {
        msg = 'Email address is not valid.';
      } else if (
        code === 'auth/user-not-found' ||
        code === 'auth/wrong-password' ||
        code === 'auth/invalid-credential'
      ) {
        // Show a single message for wrong email or password
        msg = 'Wrong password or E-mail';
      } else if (error?.message) {
        // Some Firebase SDKs include the error code only in the message string
        // (for example: "Firebase: Error (auth/invalid-credential)."). Check that and map it.
        if (/auth\/(wrong-password|user-not-found|invalid-credential)/.test(error.message)) {
          msg = 'Wrong password or E-mail';
        } else {
          msg = error.message;
        }
      }

      setErrors({ login: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.replace('/welcome');
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleBack} style={styles.backWrapper}>
        <Text style={styles.back}>{'< Back'}</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{isAdmin ? 'Admin Login' : 'Welcome Back!'}</Text>

      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
        <Switch value={isAdmin} onValueChange={setIsAdmin} />
        <Text style={{ color: '#fff', marginLeft: 8 }}>{isAdmin ? 'Admin' : 'User'}</Text>
      </View>

      <TextInput
        placeholder="Email Address"
        placeholderTextColor="#fff"
        style={styles.input}
        value={email}
        onChangeText={text => { setEmail(text); setErrors({}); }}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <View style={styles.inputWithIcon}>
        <TextInput
          placeholder="Password"
          placeholderTextColor="#fff"
          secureTextEntry={!showPassword}
          style={[styles.input, { paddingRight: 44 }]}
          value={password}
          onChangeText={text => { setPassword(text); setErrors({}); }}
        />
        <TouchableOpacity onPress={() => setShowPassword(v => !v)} style={styles.eyeInside}>
          <Ionicons name={showPassword ? 'eye' : 'eye-off'} size={20} color="#fff" />
        </TouchableOpacity>
      </View>
  {errors.login && <Text style={styles.errorText}>{errors.login}</Text>}

      <TouchableOpacity
        style={[styles.button, loading && { opacity: 0.7 }]}
        onPress={handleLogin}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading
            ? (isAdmin ? 'Logging in as Admin...' : 'Logging in...')
            : (isAdmin ? 'Login as Admin' : 'LOG IN')}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#D50000',
    justifyContent: 'center',
    padding: 24,
    alignItems: 'center',
  },
  backWrapper: {
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  back: {
    color: 'white',
    fontSize: 16,
  },
  title: {
    fontSize: 32,
    color: 'white',
    fontWeight: 'bold',
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#f77878',
    borderRadius: 20,
    padding: 12,
    marginBottom: 16,
    color: '#fff',
    width: 280,
  },
  button: {
    backgroundColor: '#fff0e6',
    padding: 16,
    borderRadius: 30,
    alignItems: 'center',
    width: 200,
  },
  buttonText: {
    color: '#e63946',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  inputWithIcon: {
    position: 'relative',
    marginBottom: 16,
  },
  eyeInside: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  errorText: {
    color: '#fff',
    backgroundColor: '#D50000',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 13,
    textAlign: 'center',
  },
});
