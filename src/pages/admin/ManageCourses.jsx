// src/pages/admin/ManageCourses.jsx

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import { getAllCourses, deleteCourse } from "../../firebase/courses";

export default function ManageCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    loadCourses();
  }, []);

  async function loadCourses() {
    setLoading(true);
    try {
      const data = await getAllCourses();
      setCourses(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load courses.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm("Delete this course? This cannot be undone.");
    if (!confirmed) return;

    try {
      await deleteCourse(id);
      loadCourses();
    } catch (err) {
      console.error(err);
      setError("Failed to delete course.");
    }
  }

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.title
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || course.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-ink)] mb-1">Manage Courses</h1>
          <p className="text-[var(--color-muted)]">Add, edit, or remove courses.</p>
        </div>
        <Link to="/admin/courses/new" className="btn-primary">
          + Add Course
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4 border border-red-200">
          {error}
        </div>
      )}

      <div className="flex gap-3 mb-4">
        <input
          type="text"
          placeholder="Search courses..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm
          focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm
          focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
        >
          <option value="All">All Status</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-[var(--color-border)] overflow-hidden shadow-sm">
        {loading ? (
          <p className="p-6 text-center text-[var(--color-muted)]">Loading courses...</p>
        ) : filteredCourses.length === 0 ? (
          <p className="p-6 text-center text-[var(--color-muted)]">No courses found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[var(--color-bg)] text-left text-[var(--color-muted)]">
                <tr>
                  <th className="px-5 py-3 font-medium">Title</th>
                  <th className="px-5 py-3 font-medium">Level</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map((course) => (
                  <tr key={course.id} className="border-t border-[var(--color-border)]">
                    <td className="px-5 py-3 text-[var(--color-ink)] font-medium">{course.title}</td>
                    <td className="px-5 py-3 text-[var(--color-text)]">{course.level}</td>
                    <td className="px-5 py-3 text-[var(--color-text)]">
                      {course.type === "Paid" ? `Paid — $${course.price}` : "Free"}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded ${
                          course.status === "Published"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-[var(--color-bg)] text-[var(--color-muted)]"
                        }`}
                      >
                        {course.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right space-x-3">
                      <Link
                        to={`/admin/courses/edit/${course.id}`}
                        className="text-[var(--color-primary)] font-medium hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(course.id)}
                        className="text-red-600 font-medium hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
