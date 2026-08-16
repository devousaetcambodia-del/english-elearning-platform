// src/pages/admin/ManageUsers.jsx

import { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { getAllUsers, updateUserRole, deleteUserProfile } from "../../firebase/users";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load users.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleToggle(user) {
    const newRole = user.role === "admin" ? "student" : "admin";
    const confirmed = window.confirm(
      `Change ${user.email || user.name}'s role to "${newRole}"?`
    );
    if (!confirmed) return;

    try {
      await updateUserRole(user.id, newRole);
      loadUsers();
    } catch (err) {
      console.error(err);
      setError("Failed to update role.");
    }
  }

  async function handleDelete(user) {
    const confirmed = window.confirm(
      `Delete ${user.email || user.name}'s profile? This removes their Firestore ` +
        `data (name, role, enrollments reference) but NOT their login account — ` +
        `they'd need to be removed from Firebase Authentication separately.`
    );
    if (!confirmed) return;

    try {
      await deleteUserProfile(user.id);
      loadUsers();
    } catch (err) {
      console.error(err);
      setError("Failed to delete user.");
    }
  }

  const filteredUsers = users.filter((user) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      user.email?.toLowerCase().includes(term) ||
      user.name?.toLowerCase().includes(term);
    const matchesRole = roleFilter === "All" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--color-ink)] mb-1">Manage Users</h1>
        <p className="text-[var(--color-muted)]">
          View registered users, change roles, or remove a profile.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4 border border-red-200">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm
          focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm
          focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
        >
          <option value="All">All Roles</option>
          <option value="admin">Admin</option>
          <option value="student">Student</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-[var(--color-border)] overflow-hidden shadow-sm">
        {loading ? (
          <p className="p-6 text-center text-[var(--color-muted)]">Loading users...</p>
        ) : filteredUsers.length === 0 ? (
          <p className="p-6 text-center text-[var(--color-muted)]">No users found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[var(--color-bg)] text-left text-[var(--color-muted)]">
                <tr>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-t border-[var(--color-border)]">
                    <td className="px-5 py-3 text-[var(--color-ink)] font-medium">
                      {user.name || "—"}
                    </td>
                    <td className="px-5 py-3 text-[var(--color-text)]">{user.email}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded ${
                          user.role === "admin"
                            ? "bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
                            : "bg-[var(--color-bg)] text-[var(--color-muted)]"
                        }`}
                      >
                        {user.role || "student"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right space-x-3">
                      <button
                        onClick={() => handleRoleToggle(user)}
                        className="text-[var(--color-primary)] font-medium hover:underline"
                      >
                        Make {user.role === "admin" ? "Student" : "Admin"}
                      </button>
                      <button
                        onClick={() => handleDelete(user)}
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
