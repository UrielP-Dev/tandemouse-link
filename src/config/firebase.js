// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB9oUf55S28cNuTS6YYuulMeWbTiTX7fmI",
  authDomain: "fluffy-roll.firebaseapp.com",
  projectId: "fluffy-roll",
  storageBucket: "fluffy-roll.firebasestorage.app",
  messagingSenderId: "534264331795",
  appId: "1:534264331795:web:86fdac4f2f0ba4701fc9e6",
  measurementId: "G-N3BGBFXYMB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);