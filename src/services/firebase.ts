import { initializeApp, getApp, getApps } from 'firebase/app';
import { Firestore, getFirestore, setLogLevel } from 'firebase/firestore';
import { getAuth, initializeAuth } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { FIREBASE_CONFIG_API_KEY } from '@env'

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: FIREBASE_CONFIG_API_KEY,
  authDomain: 'customer-manager-2ae12.firebaseapp.com',
  projectId: 'customer-manager-2ae12',
  storageBucket: 'customer-manager-2ae12.firebasestorage.app',
  messagingSenderId: '352438493466',
  appId: '1:352438493466:web:3be41d2b0ab33326cc4ca3',
};

// Initialize Firebase
let app;
if (!getApps().length) {
  console.log(getApps.length);
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

setLogLevel("debug");
let db: Firestore;
try {
  db = getFirestore(app);
  console.log('Firestore initialized successfully!');
} catch (error) {
  console.error('Error Details:', error);
}


const auth = getAuth(app);

export { db, auth };
