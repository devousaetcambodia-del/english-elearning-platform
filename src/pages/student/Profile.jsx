// src/pages/student/Profile.jsx

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getUserEnrollments, unenrollFromCourse } from "../../firebase/enrollments";
import { updateOwnProfile, getUserProfile } from "../../firebase/users";

export default function Profile() {
  const { currentUser, role } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      if (!currentUser) return;
      setLoading(true);
      try {
        const [enrollmentData, profile] = await Promise.all([
          getUserEnrollments(currentUser.uid),
          getUserProfile(currentUser.uid),
        ]);
        setEnrollments(enrollmentData);

        // Populate the editable fields with what's actually saved,
        // instead of leaving them blank on every page load.
        if (profile) {
          setName(profile.name || "");
          setPhotoUrl(profile.photoUrl || "");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [currentUser]);

  async function handleUnenroll(enrollmentId) {
    const confirmed = window.confirm("Unenroll from this course?");
    if (!confirmed) return;
    try {
      await unenrollFromCourse(enrollmentId);
      setEnrollments((prev) => prev.filter((e) => e.id !== enrollmentId));
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateOwnProfile(currentUser.uid, { name, photoUrl });
      setEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  // Initials fallback when no photo is set (e.g. "JD")
  const initials = (currentUser?.email || "?").slice(0, 2).toUpperCase();

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-8">
        <div className="flex items-center gap-4">
          <div className="relative">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt="Profile"
                className="w-16 h-16 rounded-full object-cover border border-gray-200"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-lg font-semibold">
                {initials}
              </div>
            )}
          </div>
          <div className="flex-1">
            <p className="text-lg font-semibold text-gray-800">
              {name || currentUser?.email}
            </p>
            <p className="text-sm text-gray-500">{currentUser?.email}</p>
            <span className="inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded bg-green-100 text-green-700 capitalize">
              {role}
            </span>
          </div>
          <button
            onClick={() => setEditing((v) => !v)}
            className="text-blue-600 text-sm font-medium hover:underline"
          >
            {editing ? "Cancel" : "Edit"}
          </button>
        </div>

        {editing && (
          <form onSubmit={handleSaveProfile} className="mt-5 pt-5 border-t border-gray-100 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Photo URL</label>
              <input
                type="text"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
              <p className="text-xs text-gray-400 mt-1">
                Paste a link to a photo hosted online.
              </p>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 text-white font-medium px-5 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}

        <div className="grid grid-cols-2 gap-3 mt-5 pt-5 border-t border-gray-100">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">Enrolled courses</p>
            <p className="text-xl font-semibold text-gray-800">{enrollments.length}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">Role</p>
            <p className="text-xl font-semibold text-gray-800 capitalize">{role}</p>
          </div>
        </div>
      </div>

      <h2 className="text-xl font-semibold text-gray-800 mb-4">My Courses</h2>

      {loading ? (
        <p className="text-gray-500">Loading your courses...</p>
      ) : enrollments.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center">
          <p className="text-gray-500 mb-4">You haven't enrolled in any courses yet.</p>
          <Link to="/courses" className="text-blue-600 font-medium hover:underline">
            Browse Courses →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {enrollments.map((enrollment) => (
            <div key={enrollment.id} className="flex items-center justify-between bg-white border border-gray-200 rounded-lg p-4">
              <div>
                <p className="font-medium text-gray-800">{enrollment.courseTitle}</p>
                <p className="text-xs text-gray-400">
                  Enrolled {new Date(enrollment.enrolledAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Link to={`/courses/${enrollment.courseId}`} className="text-blue-600 text-sm font-medium hover:underline">
                  View
                </Link>
                <button onClick={() => handleUnenroll(enrollment.id)} className="text-red-600 text-sm font-medium hover:underline">
                  Unenroll
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}