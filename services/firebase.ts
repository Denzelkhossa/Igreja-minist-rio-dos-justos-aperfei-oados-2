import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Using the keys provided in the original request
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

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
