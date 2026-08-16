// src/firebase/categories.js

import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "./config";

// Reference to the "categories" collection — reused by every function below
const categoriesRef = collection(db, "categories");

// ---------------------------------------------
// CREATE a new category
// ---------------------------------------------
export async function addCategory(name) {
  // addDoc auto-generates a random document ID for us
  const docRef = await addDoc(categoriesRef, {
    name: name,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
}

// ---------------------------------------------
// READ all categories
// ---------------------------------------------
export async function getAllCategories() {
  const snapshot = await getDocs(categoriesRef);
  // Convert Firestore's snapshot format into a plain array of objects,
  // including each document's id (needed later for edit/delete)
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

// ---------------------------------------------
// UPDATE an existing category by id
// ---------------------------------------------
export async function updateCategory(id, newName) {
  const categoryDoc = doc(db, "categories", id);
  await updateDoc(categoryDoc, { name: newName });
}

// ---------------------------------------------
// DELETE a category by id
// ---------------------------------------------
export async function deleteCategory(id) {
  const categoryDoc = doc(db, "categories", id);
  await deleteDoc(categoryDoc);
}