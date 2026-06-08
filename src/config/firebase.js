import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyAPFaEpHViVjNLwFFEWcA8ajL2VZh2y4U8",
  authDomain: "tandemouse-link.firebaseapp.com",
  projectId: "tandemouse-link",
  storageBucket: "tandemouse-link.firebasestorage.app",
  messagingSenderId: "1095411572665",
  appId: "1:1095411572665:web:f867790ae10a2cfffe6068",
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});