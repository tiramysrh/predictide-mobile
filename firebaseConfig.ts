// firebaseConfig.ts 

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBeN4SLaaK5HszkQIsOhrjjVvYbrXQvBYw",
  authDomain: "predictide2025.firebaseapp.com",
  projectId: "predictide2025",
  storageBucket: "predictide2025.appspot.com",
  messagingSenderId: "525099922915",
  appId: "1:525099922915:web:503b5de6eda19464445cd6"
};


// Initialize Firebase and assign it to the 'app' constant (FIX)
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
