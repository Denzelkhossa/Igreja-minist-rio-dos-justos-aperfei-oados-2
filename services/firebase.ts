import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBgWfocz6rpycz3SiJJ39Nfc1gNUd6kafk",
  authDomain: "imjachurch.firebaseapp.com",
  databaseURL: "https://imjachurch-default-rtdb.firebaseio.com",
  projectId: "imjachurch",
  storageBucket: "imjachurch.firebasestorage.app",
  messagingSenderId: "145864254479",
  appId: "1:145864254479:web:65699f2c770e212bda2f7a",
  measurementId: "G-CNK7QFG3YF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Export services for the app to use
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export { analytics };