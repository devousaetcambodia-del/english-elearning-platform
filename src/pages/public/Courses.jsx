// src/pages/public/Courses.jsx

import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getAllCourses } from "../../firebase/courses";
import { getAllCategories } from "../../firebase/categories";

const LEVELS = ["Beginner", "Elementary", "Intermediate", "Upper-Intermediate", "Advanced"];
const TYPES = ["Free", "Paid"];

export default function Courses() {
  const [searchParams] = useSearchParams();
  const categoryFromUrl = searchParams.get("category") || "All";

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [level, setLevel] = useState("All");
  const [category, setCategory] = useState(categoryFromUrl);
  const [type, setType] = useState("All");

  useEffect(() => {
    setCategory(categoryFromUrl);
  }, [categoryFromUrl]);

  useEffect(() => {
    async function load() {
      try {
        const [courseData, categoryData] = await Promise.all([
          getAllCourses(),
          getAllCategories(),
        ]);
        setCourses(courseData.filter((c) => c.status === "Published"));
        setCategories(categoryData);
      } catch (err) {
        console.error("Failed to load courses:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.title
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesLevel = level === "All" || course.level === level;
    const courseCategories = course.categories || course.skills || [];
    const matchesCategory =
      category === "All" || courseCategories.includes(category);
    const matchesType = type === "All" || course.type === type;
    return matchesSearch && matchesLevel && matchesCategory && matchesType;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 mb-8 text-center">
        Explore Our Courses
      </h1>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-10">
        <input
          type="text"
          placeholder="Search courses..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
        />

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
        >
          <option value="All">All Levels</option>
          {LEVELS.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select>

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
        >
          <option value="All">Free & Paid</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-center text-slate-500">Loading courses...</p>
      ) : filteredCourses.length === 0 ? (
        <p className="text-center text-slate-500">No courses match your filters.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const tags = course.categories || course.skills || [];
            return (
              <div
                key={course.id}
                className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
              >
                {course.thumbnailUrl ? (
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-full h-44 object-cover"
                  />
                ) : (
                  <div className="w-full h-44 bg-slate-100 flex items-center justify-center text-slate-400 text-sm">
                    No image
                  </div>
                )}

                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700">
                      {course.level}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        course.type === "Paid"
                          ? "bg-orange-50 text-orange-600"
                          : "bg-emerald-50 text-emerald-600"
                      }`}
                    >
                      {course.type === "Paid" ? `$${course.price}` : "Free"}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-800 mb-2">
                    {course.title}
                  </h3>
                  <p className="text-sm text-slate-500 mb-3 line-clamp-2">
                    {course.description}
                  </p>

                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {tags.map((t) => (
                        <span
                          key={t}
                          className="text-[11px] bg-slate-50 text-slate-600 px-2 py-0.5 rounded border border-slate-100"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="text-sm text-slate-500 mb-1">
                    Instructor: {course.instructor}
                  </p>
                  <p className="text-sm text-slate-500 mb-5">
                    Duration: {course.duration}
                  </p>

                  {/* Buttons */}
                  <div className="mt-auto flex gap-2">
                    <Link
                      to={`/courses/${course.id}`}
                      className="flex-1 text-center px-4 py-2.5 text-sm font-semibold rounded-xl bg-teal-700 text-white hover:bg-teal-800 transition-colors"
                    >
                      View Course
                    </Link>
                    <Link
                      to={`/courses/${course.id}`}
                      className="flex-1 text-center px-4 py-2.5 text-sm font-semibold rounded-xl border-2 border-teal-700 text-teal-700 hover:bg-teal-50 transition-colors"
                    >
                      Enroll
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}