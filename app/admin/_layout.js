import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase';

export default function AdminLayout() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists() && userDoc.data().isAdmin) {
          setIsLoading(false); // User is admin, allow access
        } else {
          router.replace('/'); // Not admin, redirect to home
        }
      } else {
        setIsLoading(false); // No user, allow access to login page
      }
    });
    return unsubscribe;
  }, []);

  if (isLoading) return null; // Or a loading spinner

  return <Stack screenOptions={{ headerShown: false }} />;
}