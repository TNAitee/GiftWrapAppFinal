import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../firebase';

export default function RegisterScreen() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const router = useRouter();

  const validateForm = () => {
    const newErrors = {};

    if (!username.trim()) {
      newErrors.username = 'Username is required';
    } else if (!/^[A-Za-z]+$/.test(username.trim())) {
      newErrors.username = 'Username must contain letters only';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!mobile.trim()) {
      newErrors.mobile = 'Mobile number is required';
    } else if (!/^\d{11}$/.test(mobile.trim())) {
      newErrors.mobile = 'Mobile number must be exactly 11 digits';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password should be at least 6 characters';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password && confirmPassword !== password) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      await setDoc(doc(db, 'users', userCredential.user.uid), {
        username,
        email,
        mobile,
        createdAt: new Date(),
      });

      Alert.alert('Success', 'Registration is successful');
      router.replace('/login');
    } catch (error) {
      Alert.alert('Registration failed', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.back} onPress={() => router.back()}>{'< Back'}</Text>
      <Text style={styles.title}>Create an Account</Text>

      <TextInput
        placeholder="Username"
        placeholderTextColor="#fff"
        style={styles.input}
        value={username}
        onChangeText={setUsername}
      />
      {errors.username && <Text style={styles.errorText}>{errors.username}</Text>}
      <TextInput
        placeholder="Email Address"
        placeholderTextColor="#fff"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
      <TextInput
        placeholder="Phone number"
        placeholderTextColor="#fff"
        style={styles.input}
        value={mobile}
        onChangeText={setMobile}
        keyboardType="number-pad"
      />
      {errors.mobile && <Text style={styles.errorText}>{errors.mobile}</Text>}
      <View style={styles.inputWithIcon}>
        <TextInput
          placeholder="Password"
          placeholderTextColor="#fff"
          secureTextEntry={!showPassword}
          style={[styles.input, { paddingRight: 44 }]}
          value={password}
          onChangeText={setPassword}
        />
        <TouchableOpacity onPress={() => setShowPassword(v => !v)} style={styles.eyeInside}>
          <Ionicons name={showPassword ? 'eye' : 'eye-off'} size={20} color="#fff" />
        </TouchableOpacity>
      </View>
      {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

      <View style={styles.inputWithIcon}>
        <TextInput
          placeholder="Confirm Password"
          placeholderTextColor="#fff"
          secureTextEntry={!showConfirmPassword}
          style={[styles.input, { paddingRight: 44 }]}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
        <TouchableOpacity onPress={() => setShowConfirmPassword(v => !v)} style={styles.eyeInside}>
          <Ionicons name={showConfirmPassword ? 'eye' : 'eye-off'} size={20} color="#fff" />
        </TouchableOpacity>
      </View>
      {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}

      <Text style={styles.terms}>☑ I agree to the terms and conditions</Text>

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>SIGN UP</Text>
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
  },
  back: {
    color: 'white',
    marginBottom: 16,
    fontSize: 16,
  },
  title: {
    fontSize: 30,
    color: 'white',
    fontWeight: 'bold',
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#f77878',
    borderRadius: 20,
    padding: 12,
    marginBottom: 12,
    color: 'white',
  },
  terms: {
    color: 'white',
    fontStyle: 'italic',
    fontSize: 12,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#fff0e6',
    padding: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  buttonText: {
    color: '#e63946',
    fontWeight: 'bold',
  },
  errorText: {
    color: '#fff',
    backgroundColor: '#D50000',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 8,
    fontSize: 13,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  eyeButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  inputWithIcon: {
    position: 'relative',
    marginBottom: 12,
  },
  eyeInside: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
});
