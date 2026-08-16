// src/components/admin/AdminLayout.jsx

import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

export default function AdminLayout({ children }) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { path: "/admin", label: "Dashboard" },
    { path: "/admin/courses", label: "Manage Courses" },
    { path: "/admin/categories", label: "Manage Categories" },
    { path: "/admin/users", label: "Manage Users" },
    { path: "/admin/messages", label: "Contact Messages" },
  ];

  const isActive = (path) => {
    if (path === "/admin") return location.pathname === "/admin";
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] bg-slate-50">
      {/* Mobile header */}
      <div className="md:hidden fixed top-16 left-0 right-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <span className="font-bold text-teal-700">Admin Panel</span>
        <button
          onClick={() => setSidebarOpen((o) => !o)}
          className="text-sm font-semibold text-slate-700 border border-slate-200 rounded-lg px-3 py-1.5"
        >
          {sidebarOpen ? "Close" : "Menu"}
        </button>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`w-60 bg-white border-r border-slate-200 flex flex-col fixed md:static top-[112px] md:top-0 bottom-0 left-0 z-30 transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="px-5 py-5 border-b border-slate-100 hidden md:block">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Admin
          </p>
          <h2 className="text-lg font-bold text-slate-800">Control Panel</h2>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive(item.path)
                  ? "bg-teal-700 text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-5 md:p-8 pt-20 md:pt-8">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}