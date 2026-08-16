// src/components/common/Navbar.jsx

import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { logoutUser } from "../../firebase/auth";
import { getAllCategories } from "../../firebase/categories";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase/config";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, role } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [coursesOpen, setCoursesOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const dropdownRef = useRef(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    getAllCategories()
      .then(setCategories)
      .catch((err) => console.error("Failed to load categories:", err));
  }, []);

  // Live count of unread contact messages — admin only, updates in
  // real time as new messages come in (no page refresh needed).
  useEffect(() => {
    if (role !== "admin") {
      setUnreadCount(0);
      return;
    }

    const q = query(collection(db, "contactMessages"), where("read", "==", false));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => setUnreadCount(snapshot.size),
      (err) => console.error("Failed to listen for new messages:", err)
    );

    return () => unsubscribe();
  }, [role]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setCoursesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isActive = (path) => location.pathname === path;

  const linkClass = (path) =>
    `px-3.5 py-2 text-sm font-semibold rounded-xl transition-all duration-200 ${
      isActive(path)
        ? "bg-teal-700 text-white shadow-sm"
        : "text-slate-600 hover:bg-teal-50 hover:text-teal-800"
    }`;

  const handleLogout = async () => {
    await logoutUser();
    setMobileOpen(false);
    navigate("/");
  };

  const closeMenu = () => {
    setMobileOpen(false);
    setCoursesOpen(false);
  };

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3.5">
        <Link to="/" onClick={closeMenu} className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center font-bold text-lg shadow-md group-hover:bg-teal-800 transition-colors">
            E
          </div>
          <span className="text-xl font-extrabold text-slate-800 tracking-tight">
            English<span className="text-teal-700">Hub</span>
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-1">
          <Link to="/" className={linkClass("/")}>Home</Link>
          <Link to="/about" className={linkClass("/about")}>About</Link>

          {/* Courses dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setCoursesOpen((v) => !v)}
              className={`px-3.5 py-2 text-sm font-semibold rounded-xl transition-all duration-200 inline-flex items-center gap-1 ${
                location.pathname.startsWith("/courses")
                  ? "bg-teal-700 text-white shadow-sm"
                  : "text-slate-600 hover:bg-teal-50 hover:text-teal-800"
              }`}
            >
              Courses
              <svg className={`w-4 h-4 transition-transform ${coursesOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {coursesOpen && (
              <div className="absolute top-full left-0 mt-1 w-52 bg-white border border-slate-100 rounded-xl shadow-lg py-2 z-50">
                <Link
                  to="/courses"
                  onClick={closeMenu}
                  className="block px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-800"
                >
                  All Courses
                </Link>
                {categories.length > 0 && (
                  <div className="border-t border-slate-100 my-1" />
                )}
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/courses?category=${encodeURIComponent(cat.name)}`}
                    onClick={closeMenu}
                    className="block px-4 py-2 text-sm text-slate-600 hover:bg-teal-50 hover:text-teal-800"
                  >
                    {cat.name}
                  </Link>
                ))}
                {categories.length === 0 && (
                  <p className="px-4 py-2 text-xs text-slate-400">No categories yet</p>
                )}
              </div>
            )}
          </div>

          <Link
            to={role === "admin" ? "/admin/messages" : "/contact"}
            className={`relative ${linkClass(role === "admin" ? "/admin/messages" : "/contact")}`}
          >
            {role === "admin" ? "Messages" : "Contact"}
            {role === "admin" && unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>

          {role === "admin" && (
            <Link to="/admin" className={linkClass("/admin")}>Admin</Link>
          )}

          <div className="w-px h-6 bg-slate-200 mx-3" />

          {currentUser ? (
            <div className="flex items-center gap-2">
              <Link to="/profile" className={linkClass("/profile")}>Profile</Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className={linkClass("/login")}>Login</Link>
              <Link
                to="/register"
                className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-orange-500 text-white hover:bg-orange-600 shadow-md transition-all"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-2.5 rounded-xl hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {mobileOpen ? (
            <svg className="w-6 h-6 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-1.5 shadow-lg">
          <Link to="/" className={`block ${linkClass("/")}`} onClick={closeMenu}>Home</Link>
          <Link to="/about" className={`block ${linkClass("/about")}`} onClick={closeMenu}>About</Link>
          <Link to="/courses" className={`block ${linkClass("/courses")}`} onClick={closeMenu}>All Courses</Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/courses?category=${encodeURIComponent(cat.name)}`}
              className="block px-3.5 py-2 text-sm text-slate-600 hover:bg-teal-50 rounded-xl"
              onClick={closeMenu}
            >
              {cat.name}
            </Link>
          ))}
          <Link
            to={role === "admin" ? "/admin/messages" : "/contact"}
            className={`flex items-center justify-between ${linkClass(role === "admin" ? "/admin/messages" : "/contact")}`}
            onClick={closeMenu}
          >
            {role === "admin" ? "Messages" : "Contact"}
            {role === "admin" && unreadCount > 0 && (
              <span className="bg-red-600 text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>
          {role === "admin" && (
            <Link to="/admin" className={`block ${linkClass("/admin")}`} onClick={closeMenu}>Admin</Link>
          )}
          <div className="h-px bg-slate-100 my-3" />
          {currentUser ? (
            <>
              <Link to="/profile" className={`block ${linkClass("/profile")}`} onClick={closeMenu}>Profile</Link>
              <button onClick={handleLogout} className="w-full text-left px-3.5 py-2.5 text-sm font-semibold rounded-xl bg-slate-100 text-slate-700">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={`block ${linkClass("/login")}`} onClick={closeMenu}>Login</Link>
              <Link to="/register" onClick={closeMenu} className="block px-3.5 py-2.5 text-sm font-semibold rounded-xl bg-orange-500 text-white text-center">
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}