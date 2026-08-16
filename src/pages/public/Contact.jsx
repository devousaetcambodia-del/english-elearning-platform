// src/pages/public/Contact.jsx

import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { submitContactMessage } from "../../firebase/messages";
import { getAllCourses } from "../../firebase/courses";

export default function Contact() {
  const [searchParams] = useSearchParams();
  const preselectedCourseId = searchParams.get("course") || "";

  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    courseId: "",
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Load published courses for the dropdown, and pre-fill everything
  // if we arrived here from a course's "Contact to Enroll" link.
  useEffect(() => {
    async function loadCourses() {
      try {
        const data = await getAllCourses();
        const published = data.filter((c) => c.status === "Published");
        setCourses(published);

        if (preselectedCourseId) {
          const match = published.find((c) => c.id === preselectedCourseId);
          if (match) {
            setFormData((prev) => ({
              ...prev,
              courseId: match.id,
              subject: `Enrollment inquiry: ${match.title}`,
              message: `Hi, I'd like to enroll in "${match.title}" (${
                match.type === "Paid" ? `$${match.price}` : "Free"
              }). Please let me know the next steps.`,
            }));
          }
        }
      } catch (err) {
        console.error("Failed to load courses:", err);
      }
    }
    loadCourses();
  }, [preselectedCourseId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }
    if (!formData.subject.trim()) newErrors.subject = "Subject is required";
    if (!formData.message.trim()) newErrors.message = "Message is required";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      try {
        const selectedCourse = courses.find((c) => c.id === formData.courseId);

        await submitContactMessage({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          // Stored as structured fields (not just buried in the message
          // text) so the admin inbox can show a clear course tag and
          // offer a one-click "enroll this student" action.
          courseId: selectedCourse ? selectedCourse.id : null,
          courseTitle: selectedCourse ? selectedCourse.title : null,
        });

        setSubmitted(true);
        setFormData({ name: "", email: "", subject: "", message: "", courseId: "" });
      } catch (err) {
        console.error("Failed to submit message:", err);
        setErrors({ submit: "Something went wrong. Please try again." });
      }
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm " +
    "focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)]";

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <h1 className="font-[var(--font-display)] text-4xl font-extrabold text-[var(--color-ink)] mb-2 text-center">
        Contact Us
      </h1>
      <p className="text-[var(--color-muted)] mb-10 text-center">
        Have a question, or want to enroll in a paid course? Send us a message.
      </p>

      {submitted && (
        <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg px-4 py-3 mb-6 text-sm">
          Your message has been sent successfully! We'll get back to you shortly.
        </div>
      )}
      {errors.submit && (
        <div className="bg-red-50 text-red-600 border border-red-200 rounded-lg px-4 py-3 mb-6 text-sm">
          {errors.submit}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 bg-white border border-[var(--color-border)] rounded-2xl p-6 sm:p-8 shadow-sm">
        <div>
          <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
            Full Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={inputClass}
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
            Email Address
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={inputClass}
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
            Which course are you interested in? <span className="text-[var(--color-muted)] font-normal">(optional)</span>
          </label>
          <select
            name="courseId"
            value={formData.courseId}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">General inquiry (no specific course)</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} — {c.type === "Paid" ? `$${c.price}` : "Free"}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
            Subject
          </label>
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            className={inputClass}
          />
          {errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
            Message
          </label>
          <textarea
            name="message"
            value={formData.message}
            onChange={handleChange}
            rows={5}
            className={inputClass}
          />
          {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message}</p>}
        </div>

        <button type="submit" className="btn-primary w-full justify-center">
          Send Message
        </button>
      </form>
    </div>
  );
}
