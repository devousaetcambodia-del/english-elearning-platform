// src/pages/admin/Dashboard.jsx

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AdminLayout from "../../components/admin/AdminLayout";
import { getCollectionCount } from "../../firebase/stats";

export default function Dashboard() {
  const { currentUser } = useAuth();

  const [stats, setStats] = useState({
    users: null,
    courses: null,
    categories: null,
    messages: null,
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        const [users, courses, categories, messages] = await Promise.all([
          getCollectionCount("users"),
          getCollectionCount("courses"),
          getCollectionCount("categories"),
          getCollectionCount("contactMessages"),
        ]);
        setStats({ users, courses, categories, messages });
      } catch (err) {
        console.error("Failed to fetch dashboard stats:", err);
      }
    }
    fetchStats();
  }, []);

  const cards = [
    { label: "Total Students", value: stats.users },
    { label: "Total Courses", value: stats.courses },
    { label: "Categories", value: stats.categories },
    { label: "Messages", value: stats.messages },
  ];

  return (
    <AdminLayout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 mb-1">
          Dashboard Overview
        </h1>
        <p className="text-slate-500">
          Welcome back, {currentUser?.email}
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <p className="text-sm font-medium text-slate-500 mb-2">
              {card.label}
            </p>
            <p className="text-3xl font-extrabold text-slate-800">
              {card.value === null ? "..." : card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800">Quick Actions</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/courses/new"
            className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Add New Course
          </Link>
          <Link
            to="/admin/courses"
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition-colors"
          >
            Manage Courses
          </Link>
          <Link
            to="/admin/users"
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition-colors"
          >
            Manage Users
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}