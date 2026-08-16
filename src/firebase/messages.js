// src/firebase/messages.js

import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  orderBy,
  query,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "./config";

const messagesRef = collection(db, "contactMessages");

// ---------------------------------------------
// CREATE a new contact message (called from the public Contact page)
// ---------------------------------------------
export async function submitContactMessage(messageData) {
  // messageData: { name, email, subject, message }
  await addDoc(messagesRef, {
    ...messageData,
    read: false,
    createdAt: new Date().toISOString(),
  });
}

// ---------------------------------------------
// READ all contact messages, newest first (for the admin page)
// ---------------------------------------------
export async function getAllMessages() {
  // orderBy sorts results directly in the Firestore query,
  // more efficient than fetching all and sorting client-side
  const q = query(messagesRef, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

// ---------------------------------------------
// MARK a single message as read (called when the admin clicks to
// open/expand it)
// ---------------------------------------------
export async function markMessageRead(id) {
  const messageDoc = doc(db, "contactMessages", id);
  await updateDoc(messageDoc, { read: true });
}

// ---------------------------------------------
// MARK all currently-unread messages as read
// ---------------------------------------------
export async function markAllMessagesRead() {
  const q = query(messagesRef, where("read", "==", false));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return;

  const batch = writeBatch(db);
  snapshot.docs.forEach((docSnap) => {
    batch.update(docSnap.ref, { read: true });
  });
  await batch.commit();
}

// ---------------------------------------------
// DELETE a message by id
// ---------------------------------------------
export async function deleteMessage(id) {
  const messageDoc = doc(db, "contactMessages", id);
  await deleteDoc(messageDoc);
}