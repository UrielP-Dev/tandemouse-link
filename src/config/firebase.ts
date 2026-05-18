import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Proyecto Firebase: tandemouse-link (misma consola donde publicaste las reglas)
const firebaseConfig = {
  apiKey: 'AIzaSyAPFaEpHViVjNLwFFEWcA8ajL2VZh2y4U8',
  authDomain: 'tandemouse-link.firebaseapp.com',
  databaseURL: 'https://tandemouse-link-default-rtdb.firebaseio.com',
  projectId: 'tandemouse-link',
  storageBucket: 'tandemouse-link.firebasestorage.app',
  messagingSenderId: '1095411572665',
  appId: '1:1095411572665:web:f867790ae10a2cfffe6068',
  measurementId: 'G-BBD62NNGKC',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp);
export const storage = getStorage(firebaseApp);
