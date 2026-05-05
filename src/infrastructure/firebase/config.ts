import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyAPFaEpHViVjNLwFFEWcA8ajL2VZh2y4U8",
  authDomain: "tandemouse-link.firebaseapp.com",
  databaseURL: "https://tandemouse-link-default-rtdb.firebaseio.com",
  projectId: "tandemouse-link",
  storageBucket: "tandemouse-link.firebasestorage.app",
  messagingSenderId: "1095411572665",
  appId: "1:1095411572665:web:f867790ae10a2cfffe6068",
  measurementId: "G-BBD62NNGKC"
};

export const app = initializeApp(firebaseConfig);