// src/firebase/config.js

// Import the core Firebase app initializer
import { initializeApp } from "firebase/app";

// Import the specific services we need
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase configuration values, pulled from environment variables (.env file)
// This keeps sensitive keys out of the source code itself
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize the Firebase app with our config
const app = initializeApp(firebaseConfig);

// Initialize and export each Firebase service so other files can use them
export const auth = getAuth(app);    // handles login/register/logout
export const db = getFirestore(app); // handles Firestore database (courses, users, etc.)

// Note: We're not using Firebase Storage in this project (using image URLs
// for course thumbnails instead), so getStorage() is omitted here.