import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBKAspkSxCmvMBlvUjJQ63cSGBrBNhoBZ0",
  authDomain: "loja-mobile-d200d.firebaseapp.com",
  projectId: "loja-mobile-d200d",
  storageBucket: "loja-mobile-d200d.firebasestorage.app",
  messagingSenderId: "998418069085",
  appId: "1:998418069085:web:ed613182fd4421c4973fb4",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);