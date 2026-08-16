// src/firebase/auth.js

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "./config";

// ---------------------------------------------
// REGISTER a new user
// ---------------------------------------------
// Creates the user in Firebase Authentication, then creates
// a matching document in Firestore's "users" collection to store
// extra info (name, role) that Firebase Auth itself doesn't store.
export async function registerUser(name, email, password) {
  // Step 1: Create the user in Firebase Authentication
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Step 2: Create a corresponding user profile document in Firestore
  // We use the user's Auth UID as the document ID so they stay linked
  await setDoc(doc(db, "users", user.uid), {
    name: name,
    email: email,
    role: "student", // every new signup defaults to "student" role
    createdAt: new Date().toISOString(),
  });

  return user;
}

// ---------------------------------------------
// LOGIN an existing user
// ---------------------------------------------
export async function loginUser(email, password) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

// ---------------------------------------------
// LOGOUT the current user
// ---------------------------------------------
export async function logoutUser() {
  await signOut(auth);
}

// ---------------------------------------------
// FORGOT PASSWORD - sends a password reset email
// ---------------------------------------------
export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

// ---------------------------------------------
// GET a user's role + profile data from Firestore
// ---------------------------------------------
// Used after login to check if the user is "admin" or "student"
export async function getUserProfile(uid) {
  const userDoc = await getDoc(doc(db, "users", uid));
  if (userDoc.exists()) {
    return userDoc.data(); // returns { name, email, role, createdAt }
  }
  return null;
}