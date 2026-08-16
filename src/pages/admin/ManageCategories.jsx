// src/pages/admin/ManageCategories.jsx

import { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  addCategory,
  getAllCategories,
  updateCategory,
  deleteCategory,
} from "../../firebase/categories";

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCategoryName, setNewCategoryName] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  const [error, setError] = useState("");

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    setLoading(true);
    try {
      const data = await getAllCategories();
      setCategories(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError("");

    if (!newCategoryName.trim()) {
      setError("Category name cannot be empty.");
      return;
    }

    try {
      await addCategory(newCategoryName.trim());
      setNewCategoryName("");
      loadCategories();
    } catch (err) {
      console.error(err);
      setError("Failed to add category.");
    }
  }

  function startEditing(category) {
    setEditingId(category.id);
    setEditingName(category.name);
  }

  async function handleUpdate(id) {
    if (!editingName.trim()) return;

    try {
      await updateCategory(id, editingName.trim());
      setEditingId(null);
      loadCategories();
    } catch (err) {
      console.error(err);
      setError("Failed to update category.");
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm("Delete this category? This cannot be undone.");
    if (!confirmed) return;

    try {
      await deleteCategory(id);
      loadCategories();
    } catch (err) {
      console.error(err);
      setError("Failed to delete category.");
    }
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--color-ink)] mb-1">Manage Categories</h1>
        <p className="text-[var(--color-muted)]">Add, edit, or remove course categories.</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4 border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleAdd} className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="New category name (e.g. Grammar)"
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          className="flex-1 border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm
          focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
        />
        <button type="submit" className="btn-primary">
          Add Category
        </button>
      </form>

      <div className="bg-white rounded-xl border border-[var(--color-border)] overflow-hidden shadow-sm">
        {loading ? (
          <p className="p-6 text-center text-[var(--color-muted)]">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="p-6 text-center text-[var(--color-muted)]">
            No categories yet. Add one above.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[var(--color-bg)] text-left text-[var(--color-muted)]">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id} className="border-t border-[var(--color-border)]">
                  <td className="px-5 py-3">
                    {editingId === category.id ? (
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="border border-[var(--color-border)] rounded-md px-3 py-1.5 text-sm w-full max-w-xs
                        focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                      />
                    ) : (
                      <span className="text-[var(--color-ink)]">{category.name}</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right space-x-3">
                    {editingId === category.id ? (
                      <>
                        <button
                          onClick={() => handleUpdate(category.id)}
                          className="text-emerald-600 font-medium hover:underline"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-[var(--color-muted)] font-medium hover:underline"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEditing(category)}
                          className="text-[var(--color-primary)] font-medium hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(category.id)}
                          className="text-red-600 font-medium hover:underline"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}
