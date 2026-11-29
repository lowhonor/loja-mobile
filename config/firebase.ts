import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyATmhzDtHIHavoFHEooMbobkYpVp8wi9Sc",
  authDomain: "app-mobile-319a3.firebaseapp.com",
  projectId: "app-mobile-319a3",
  storageBucket: "app-mobile-319a3.firebasestorage.app",
  messagingSenderId: "1035779516956",
  appId: "1:1035779516956:web:79384878a90c4799770dd9",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);