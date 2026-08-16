// src/firebase/enrollments.js

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "./config";

const enrollmentsRef = collection(db, "enrollments");

// Generates a short, human-friendly access code like "EN-7F3K9Q"
// (avoids confusing characters like 0/O and 1/I)
function generateEnrollmentCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `EN-${code}`;
}

// ---------------------------------------------
// CHECK if a user is already enrolled (just the id — kept for backward compatibility)
// ---------------------------------------------
export async function isEnrolled(userId, courseId) {
  const q = query(
    enrollmentsRef,
    where("userId", "==", userId),
    where("courseId", "==", courseId)
  );
  const snapshot = await getDocs(q);
  if (!snapshot.empty) {
    return snapshot.docs[0].id;
  }
  return null;
}

// ---------------------------------------------
// GET the full enrollment document (includes enrollmentCode, quizScore, etc.)
// Used by the course details page and the learning page.
// ---------------------------------------------
export async function getEnrollment(userId, courseId) {
  const q = query(
    enrollmentsRef,
    where("userId", "==", userId),
    where("courseId", "==", courseId)
  );
  const snapshot = await getDocs(q);
  if (!snapshot.empty) {
    const docSnap = snapshot.docs[0];
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}
// ---------------------------------------------
// ENROLL a user in a course — generates and returns an access code.
// Kept simple on purpose: for paid courses, "enrolling" grants access
// immediately (no real payment gateway wired up yet).
// ---------------------------------------------
export async function enrollInCourse(userId, courseId, courseTitle) {
  const enrollmentCode = generateEnrollmentCode();
  await addDoc(enrollmentsRef, {
    userId,
    courseId,
    courseTitle,
    enrollmentCode,
    enrolledAt: new Date().toISOString(),
    quizScore: null,
    quizTotal: null,
  });
  return enrollmentCode;
}

// ---------------------------------------------
// GET all courses a specific user is enrolled in
// ---------------------------------------------
export async function getUserEnrollments(userId) {
  const q = query(enrollmentsRef, where("userId", "==", userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

// ---------------------------------------------
// UN-ENROLL (remove) a user from a course
// ---------------------------------------------
export async function unenrollFromCourse(enrollmentId) {
  await deleteDoc(doc(db, "enrollments", enrollmentId));
}

// ---------------------------------------------
// GET the top N most-enrolled courses (by enrollment count)
// Used on the homepage's "Popular Courses" section.
// ---------------------------------------------
export async function getPopularCourses(limitCount = 3) {
  const snapshot = await getDocs(enrollmentsRef);
  const counts = {};

  snapshot.docs.forEach((docSnap) => {
    const courseId = docSnap.data().courseId;
    if (!courseId) return;
    counts[courseId] = (counts[courseId] || 0) + 1;
  });

  return Object.entries(counts)
    .map(([courseId, count]) => ({ courseId, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limitCount);
}

// ---------------------------------------------
// SAVE a student's quiz result onto their enrollment record
// ---------------------------------------------
export async function saveQuizScore(enrollmentId, score, total) {
  const enrollmentDoc = doc(db, "enrollments", enrollmentId);
  await updateDoc(enrollmentDoc, {
    quizScore: score,
    quizTotal: total,
    quizCompletedAt: new Date().toISOString(),
  });
}