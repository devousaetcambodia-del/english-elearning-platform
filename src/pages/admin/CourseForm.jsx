// src/pages/admin/CourseForm.jsx

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import { addCourse, updateCourse, getCourseById } from "../../firebase/courses";
import { getAllCategories } from "../../firebase/categories";

const LEVELS = ["Beginner", "Elementary", "Intermediate", "Upper-Intermediate", "Advanced"];

const emptyQuestion = () => ({ question: "", options: ["", "", "", ""], correctIndex: 0 });

export default function CourseForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [activeTab, setActiveTab] = useState("basic");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    thumbnailUrl: "",
    level: "Beginner",
    skills: [],
    type: "Free",
    price: "",
    accessCode: "",
    instructor: "",
    duration: "",
    status: "Draft",
    videoUrl: "",
    contentBlocks: [],
    materials: [],
    quiz: [],
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const cats = await getAllCategories();
        setCategories(cats);
      } catch (err) {
        console.error("Failed to load categories:", err);
      }

      if (!isEditMode) return;

      try {
        const existingCourse = await getCourseById(id);
        if (existingCourse) {
          setFormData((prev) => ({
            ...prev,
            ...existingCourse,
            skills: existingCourse.categories || existingCourse.skills || [],
            contentBlocks: existingCourse.contentBlocks || [],
            materials: existingCourse.materials || [],
            quiz: existingCourse.quiz || [],
          }));
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load course data.");
      }
    }
    loadData();
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleSkill = (skill) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const addTextBlock = () => {
    setFormData((prev) => ({
      ...prev,
      contentBlocks: [...prev.contentBlocks, { type: "text", text: "" }],
    }));
  };

  const addImageBlock = () => {
    setFormData((prev) => ({
      ...prev,
      contentBlocks: [...prev.contentBlocks, { type: "image", url: "", caption: "" }],
    }));
  };

  const updateBlock = (index, field, value) => {
    setFormData((prev) => {
      const contentBlocks = [...prev.contentBlocks];
      contentBlocks[index] = { ...contentBlocks[index], [field]: value };
      return { ...prev, contentBlocks };
    });
  };

  const removeBlock = (index) => {
    setFormData((prev) => ({
      ...prev,
      contentBlocks: prev.contentBlocks.filter((_, i) => i !== index),
    }));
  };

  const moveBlock = (index, direction) => {
    setFormData((prev) => {
      const contentBlocks = [...prev.contentBlocks];
      const newIndex = index + direction;
      if (newIndex < 0 || newIndex >= contentBlocks.length) return prev;
      [contentBlocks[index], contentBlocks[newIndex]] = [
        contentBlocks[newIndex],
        contentBlocks[index],
      ];
      return { ...prev, contentBlocks };
    });
  };

  const addMaterial = () => {
    setFormData((prev) => ({
      ...prev,
      materials: [...prev.materials, { name: "", url: "" }],
    }));
  };

  const updateMaterial = (index, field, value) => {
    setFormData((prev) => {
      const materials = [...prev.materials];
      materials[index] = { ...materials[index], [field]: value };
      return { ...prev, materials };
    });
  };

  const removeMaterial = (index) => {
    setFormData((prev) => ({
      ...prev,
      materials: prev.materials.filter((_, i) => i !== index),
    }));
  };

  const addQuestion = () => {
    setFormData((prev) => ({ ...prev, quiz: [...prev.quiz, emptyQuestion()] }));
  };

  const updateQuestion = (index, field, value) => {
    setFormData((prev) => {
      const quiz = [...prev.quiz];
      quiz[index] = { ...quiz[index], [field]: value };
      return { ...prev, quiz };
    });
  };

  const updateOption = (qIndex, optIndex, value) => {
    setFormData((prev) => {
      const quiz = [...prev.quiz];
      const options = [...quiz[qIndex].options];
      options[optIndex] = value;
      quiz[qIndex] = { ...quiz[qIndex], options };
      return { ...prev, quiz };
    });
  };

  const removeQuestion = (index) => {
    setFormData((prev) => ({ ...prev, quiz: prev.quiz.filter((_, i) => i !== index) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.title.trim() || !formData.instructor.trim()) {
      setError("Please fill in the required fields in Basic Information.");
      setActiveTab("basic");
      return;
    }

    try {
      setLoading(true);
      const dataToSave = {
        ...formData,
        categories: formData.skills,
        skills: formData.skills,
        price: formData.type === "Paid" ? Number(formData.price) || 0 : 0,
      };

      if (isEditMode) {
        await updateCourse(id, dataToSave);
      } else {
        await addCourse(dataToSave);
      }
      navigate("/admin/courses");
    } catch (err) {
      console.error(err);
      setError("Failed to save course. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const tabClass = (tab) =>
    `px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors ${
      activeTab === tab
        ? "bg-teal-700 text-white"
        : "text-[var(--color-text)] hover:bg-[var(--color-bg)]"
    }`;

  const inputClass =
    "w-full rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600";

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-[var(--color-ink)] mb-6">
        {isEditMode ? "Edit Course" : "Add New Course"}
      </h1>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4 border border-red-200 max-w-3xl">
          {error}
        </div>
      )}

      <div className="flex gap-2 mb-6">
        <button type="button" onClick={() => setActiveTab("basic")} className={tabClass("basic")}>
          Basic Information
        </button>
        <button type="button" onClick={() => setActiveTab("content")} className={tabClass("content")}>
          Learning Content
        </button>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl">
        {/* ---------- BASIC INFO TAB ---------- */}
        <div className={activeTab === "basic" ? "space-y-5" : "hidden"}>
          <div className="bg-white rounded-xl border border-[var(--color-border)] p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
                Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
                Thumbnail Image URL
              </label>
              <input
                type="text"
                name="thumbnailUrl"
                placeholder="https://example.com/image.jpg"
                value={formData.thumbnailUrl}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
                  Level
                </label>
                <select name="level" value={formData.level} onChange={handleChange} className={inputClass}>
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
                  Duration
                </label>
                <input
                  type="text"
                  name="duration"
                  placeholder="e.g. 4 weeks"
                  value={formData.duration}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            {/* CATEGORIES — from Manage Categories */}
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                Categories{" "}
                <span className="text-[var(--color-muted)] font-normal">(select one or more)</span>
              </label>
              <p className="text-xs text-[var(--color-muted)] mb-3">
                Classify this course (e.g. Reading, Grammar, IFL Exam). Add more in Manage Categories.
              </p>
              {categories.length === 0 ? (
                <p className="text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                  No categories yet. Go to <strong>Manage Categories</strong> and add some first.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleSkill(cat.name)}
                      className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
                        formData.skills.includes(cat.name)
                          ? "bg-teal-700 text-white border-teal-700"
                          : "border-[var(--color-border)] text-[var(--color-text)] hover:border-teal-600"
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
                  Course Type
                </label>
                <select name="type" value={formData.type} onChange={handleChange} className={inputClass}>
                  <option value="Free">Free</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
              {formData.type === "Paid" && (
                <div>
                  <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    name="price"
                    min="0"
                    value={formData.price}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              )}
            </div>

            {formData.type === "Paid" && (
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
                  Access Code
                </label>
                <input
                  type="text"
                  name="accessCode"
                  placeholder="e.g. ENG2026"
                  value={formData.accessCode}
                  onChange={handleChange}
                  className={inputClass}
                />
                <p className="text-xs text-[var(--color-muted)] mt-1">
                  Share this code with a student after they've paid — they'll enter it on the
                  course page to unlock access. This code is never shown publicly anywhere on
                  the site.
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
                Instructor *
              </label>
              <input
                type="text"
                name="instructor"
                value={formData.instructor}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
                Status
              </label>
              <select name="status" value={formData.status} onChange={handleChange} className={inputClass}>
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
              </select>
            </div>
          </div>
        </div>

        {/* ---------- LEARNING CONTENT TAB ---------- */}
        <div className={activeTab === "content" ? "space-y-6" : "hidden"}>
          <div className="bg-white rounded-xl border border-[var(--color-border)] p-6">
            <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
              Video URL
            </label>
            <input
              type="text"
              name="videoUrl"
              placeholder="https://... (YouTube, Drive, or direct video URL)"
              value={formData.videoUrl}
              onChange={handleChange}
              className={inputClass}
            />
            <p className="text-xs text-[var(--color-muted)] mt-1">
              Paste a YouTube link, Google Drive share link, or direct video file URL.
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[var(--color-border)] p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-[var(--color-ink)]">Lesson Content</h3>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={addTextBlock}
                  className="text-sm font-semibold text-teal-700 hover:underline"
                >
                  + Add Text
                </button>
                <button
                  type="button"
                  onClick={addImageBlock}
                  className="text-sm font-semibold text-teal-700 hover:underline"
                >
                  + Add Image
                </button>
              </div>
            </div>
            <p className="text-xs text-[var(--color-muted)] mb-4">
              Lesson explanations, notes, or resource links. Blocks appear in order.
            </p>

            {formData.contentBlocks.length === 0 && (
              <p className="text-sm text-[var(--color-muted)]">No lesson content added yet.</p>
            )}

            <div className="space-y-4">
              {formData.contentBlocks.map((block, i) => (
                <div key={i} className="border border-[var(--color-border)] rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-[var(--color-ink)]">
                      {block.type === "text" ? "Text block" : "Image block"} #{i + 1}
                    </span>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => moveBlock(i, -1)} className="text-xs text-slate-500 hover:underline">
                        Up
                      </button>
                      <button type="button" onClick={() => moveBlock(i, 1)} className="text-xs text-slate-500 hover:underline">
                        Down
                      </button>
                      <button type="button" onClick={() => removeBlock(i)} className="text-xs text-red-500 hover:underline">
                        Remove
                      </button>
                    </div>
                  </div>
                  {block.type === "text" ? (
                    <textarea
                      rows={4}
                      placeholder="Lesson text..."
                      value={block.text || ""}
                      onChange={(e) => updateBlock(i, "text", e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Image URL"
                        value={block.url || ""}
                        onChange={(e) => updateBlock(i, "url", e.target.value)}
                        className={inputClass}
                      />
                      <input
                        type="text"
                        placeholder="Caption (optional)"
                        value={block.caption || ""}
                        onChange={(e) => updateBlock(i, "caption", e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[var(--color-border)] p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-[var(--color-ink)]">Study Materials</h3>
              <button
                type="button"
                onClick={addMaterial}
                className="text-sm font-semibold text-teal-700 hover:underline"
              >
                + Add Material
              </button>
            </div>
            {formData.materials.length === 0 && (
              <p className="text-sm text-[var(--color-muted)]">No materials added yet.</p>
            )}
            <div className="space-y-3">
              {formData.materials.map((mat, i) => (
                <div key={i} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Material name"
                    value={mat.name}
                    onChange={(e) => updateMaterial(i, "name", e.target.value)}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    placeholder="Download / file URL"
                    value={mat.url}
                    onChange={(e) => updateMaterial(i, "url", e.target.value)}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => removeMaterial(i)}
                    className="text-red-500 text-sm px-2 shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[var(--color-border)] p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-[var(--color-ink)]">Quiz</h3>
              <button
                type="button"
                onClick={addQuestion}
                className="text-sm font-semibold text-teal-700 hover:underline"
              >
                + Add Question
              </button>
            </div>
            {formData.quiz.length === 0 && (
              <p className="text-sm text-[var(--color-muted)]">No quiz questions yet.</p>
            )}
            <div className="space-y-4">
              {formData.quiz.map((q, qIndex) => (
                <div key={qIndex} className="border border-[var(--color-border)] rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-[var(--color-ink)]">
                      Question {qIndex + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeQuestion(qIndex)}
                      className="text-red-500 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Question text"
                    value={q.question}
                    onChange={(e) => updateQuestion(qIndex, "question", e.target.value)}
                    className={`${inputClass} mb-3`}
                  />
                  <p className="text-xs text-[var(--color-muted)] mb-2">
                    Select the correct answer:
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, optIndex) => (
                      <div key={optIndex} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${qIndex}`}
                          checked={q.correctIndex === optIndex}
                          onChange={() => updateQuestion(qIndex, "correctIndex", optIndex)}
                        />
                        <input
                          type="text"
                          placeholder={`Option ${optIndex + 1}`}
                          value={opt}
                          onChange={(e) => updateOption(qIndex, optIndex, e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-6">
          <button type="submit" disabled={loading} className="btn-primary disabled:opacity-60">
            {loading ? "Saving..." : isEditMode ? "Update Course" : "Create Course"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/courses")}
            className="text-[var(--color-text)] font-medium px-6 py-2.5 rounded-lg hover:bg-[var(--color-bg)] transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}