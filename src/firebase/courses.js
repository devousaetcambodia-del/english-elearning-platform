// src/firebase/courses.js

import {
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "./config";

const coursesRef = collection(db, "courses");

// ---------------------------------------------
// CREATE a new course
// ---------------------------------------------
// courseData is an object: { title, description, category, level,
// instructor, duration, thumbnailUrl, status }
export async function addCourse(courseData) {
  const docRef = await addDoc(coursesRef, {
    ...courseData,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
}

// ---------------------------------------------
// READ all courses
// ---------------------------------------------
export async function getAllCourses() {
  const snapshot = await getDocs(coursesRef);
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

// ---------------------------------------------
// READ a single course by id (used for Course Details + Edit forms)
// ---------------------------------------------
export async function getCourseById(id) {
  const courseDoc = doc(db, "courses", id);
  const snapshot = await getDoc(courseDoc);
  if (snapshot.exists()) {
    return { id: snapshot.id, ...snapshot.data() };
  }
  return null;
}

// ---------------------------------------------
// UPDATE an existing course by id
// ---------------------------------------------
export async function updateCourse(id, courseData) {
  const courseDoc = doc(db, "courses", id);
  await updateDoc(courseDoc, courseData);
}

// ---------------------------------------------
// DELETE a course by id
// ---------------------------------------------
export async function deleteCourse(id) {
  const courseDoc = doc(db, "courses", id);
  await deleteDoc(courseDoc);
}