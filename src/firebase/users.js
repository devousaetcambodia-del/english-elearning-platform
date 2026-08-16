// src/firebase/users.js

import {
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from "firebase/firestore";
import { db } from "./config";

const usersRef = collection(db, "users");

// ---------------------------------------------
// READ a single user's profile document (used by the Profile page to
// load the current user's saved name/photo when it mounts)
// ---------------------------------------------
export async function getUserProfile(uid) {
  const userDoc = doc(db, "users", uid);
  const snapshot = await getDoc(userDoc);
  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...snapshot.data() };
}

// ---------------------------------------------
// FIND a user by their email (used by the admin's "Manually Enroll"
// action on a contact message — messages only store an email, not a uid)
// ---------------------------------------------
export async function getUserByEmail(email) {
  const q = query(usersRef, where("email", "==", email));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const docSnap = snapshot.docs[0];
  return { id: docSnap.id, ...docSnap.data() };
}

// ---------------------------------------------
// READ all users
// ---------------------------------------------
export async function getAllUsers() {
  const snapshot = await getDocs(usersRef);
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

// ---------------------------------------------
// UPDATE a user's role (student <-> admin)
// ---------------------------------------------
export async function updateUserRole(uid, newRole) {
  const userDoc = doc(db, "users", uid);
  await updateDoc(userDoc, { role: newRole });
}

// ---------------------------------------------
// DELETE a user's Firestore profile document
// ---------------------------------------------
// Note: this only deletes their Firestore profile data (name, role, etc.),
// NOT their actual Firebase Authentication login account. Deleting the
// Auth account itself requires the Firebase Admin SDK, which runs on a
// server — not available directly from client-side code for security
// reasons. We'll explain this limitation clearly in the UI.
export async function deleteUserProfile(uid) {
  const userDoc = doc(db, "users", uid);
  await deleteDoc(userDoc);
}

// ---------------------------------------------
// UPDATE the current user's own profile (name + photo URL)
// ---------------------------------------------
export async function updateOwnProfile(uid, data) {
  const userDoc = doc(db, "users", uid);
  await updateDoc(userDoc, data);
}