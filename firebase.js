import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBKFX5e7tPavNtdIkBzZjL_7fVeZEoP6qU",
  authDomain: "giftwrap-6e49a.firebaseapp.com",
  projectId: "giftwrap-6e49a",
  storageBucket: "giftwrap-6e49a.firebasestorage.app",
  messagingSenderId: "1070228288854",
  appId: "1:1070228288854:web:363828f3c7626f69ea92f7",
  measurementId: "G-F66ZZ54KHK"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);  // Add this line
