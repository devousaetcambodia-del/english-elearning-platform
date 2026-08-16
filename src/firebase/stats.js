// src/firebase/stats.js

import { collection, getCountFromServer } from "firebase/firestore";
import { db } from "./config";

// getCollectionCount takes a Firestore collection name and returns
// how many documents exist in it — used for the admin dashboard stat cards
export async function getCollectionCount(collectionName) {
  const coll = collection(db, collectionName);
  const snapshot = await getCountFromServer(coll);
  return snapshot.data().count;
}