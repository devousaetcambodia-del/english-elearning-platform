// src/pages/public/CourseDetails.jsx

import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getCourseById } from "../../firebase/courses";
import { useAuth } from "../../context/AuthContext";
import { getEnrollment, enrollInCourse } from "../../firebase/enrollments";

// TODO: replace with your real Telegram username
const TELEGRAM_USERNAME = "devousat";
const ADMIN_EMAIL = "devousaetcambodia@gmail.com";

export default function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrollment, setEnrollment] = useState(null);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState("");

  // Code redemption for paid courses
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [redeeming, setRedeeming] = useState(false);

  useEffect(() => {
    async function loadCourse() {
      setLoading(true);
      try {
        const data = await getCourseById(id);
        setCourse(data);

        if (currentUser && data) {
          const existing = await getEnrollment(currentUser.uid, id);
          setEnrollment(existing);
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load course.");
      } finally {
        setLoading(false);
      }
    }

    loadCourse();
  }, [id, currentUser]);

  // Free courses only — instant self-enroll, no payment/admin step needed.
  async function handleFreeEnroll() {
    if (!currentUser) {
      navigate("/register");
      return;
    }

    setEnrolling(true);
    setError("");

    try {
      await enrollInCourse(currentUser.uid, id, course.title);
      const newEnrollment = await getEnrollment(currentUser.uid, id);
      setEnrollment(newEnrollment);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setEnrolling(false);
    }
  }

  // Paid courses only — student enters the code you gave them after payment.
  async function handleRedeemCode(e) {
    e.preventDefault();
    setCodeError("");

    if (!codeInput.trim()) {
      setCodeError("Please enter your access code.");
      return;
    }

    // Case-insensitive, trimmed comparison so a stray space or different
    // capitalization doesn't block a legitimately correct code.
    const isMatch =
      codeInput.trim().toLowerCase() === (course.accessCode || "").trim().toLowerCase();

    if (!isMatch) {
      setCodeError("That code doesn't match. Please check it and try again.");
      return;
    }

    setRedeeming(true);
    try {
      await enrollInCourse(currentUser.uid, id, course.title);
      // Skip the "you're enrolled" screen entirely — go straight to
      // the lesson, since they already know the code they just typed.
      navigate(`/courses/${id}/learn`);
    } catch (err) {
      console.error(err);
      setCodeError("Something went wrong. Please try again.");
    } finally {
      setRedeeming(false);
    }
  }

  if (loading) {
    return <p className="text-center py-16 text-[var(--color-muted)]">Loading course...</p>;
  }
  if (!course) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[var(--color-ink)] mb-4">Course Not Found</h1>
        <Link to="/courses" className="text-[var(--color-primary)] hover:underline">
          ← Back to Courses
        </Link>
      </div>
    );
  }

  const isPaid = course.type === "Paid";
  const emailHref = `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(
    `Enrollment: ${course.title}`
  )}&body=${encodeURIComponent(
    `Hi, I'd like to enroll in "${course.title}" ($${course.price}). Please let me know how to proceed with payment.`
  )}`;
  const telegramHref = `https://t.me/${TELEGRAM_USERNAME}`;
  const contactPageHref = `/contact?course=${id}`;

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <Link to="/courses" className="text-[var(--color-primary)] text-sm hover:underline">
        ← Back to Courses
      </Link>

      <div className="flex items-center gap-2 mt-4 mb-3">
        <span className="inline-block bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-semibold px-2 py-1 rounded">
          {course.level}
        </span>
        <span
          className={`text-xs font-semibold px-2 py-1 rounded ${
            isPaid ? "bg-orange-50 text-orange-600" : "bg-emerald-50 text-emerald-600"
          }`}
        >
          {isPaid ? `$${course.price}` : "Free"}
        </span>
      </div>

      <h1 className="text-3xl font-bold text-[var(--color-ink)] mb-4">{course.title}</h1>

      <div className="flex flex-wrap gap-6 text-sm text-[var(--color-muted)] mb-6">
        <p>
          Instructor: <span className="font-medium text-[var(--color-text)]">{course.instructor}</span>
        </p>
        <p>
          Duration: <span className="font-medium text-[var(--color-text)]">{course.duration}</span>
        </p>
      </div>

      {course.skills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-6">
          {course.skills.map((s) => (
            <span
              key={s}
              className="text-xs bg-[var(--color-bg)] text-[var(--color-text)] px-2.5 py-1 rounded border border-[var(--color-border)]"
            >
              {s}
            </span>
          ))}
        </div>
      )}

      {course.thumbnailUrl && (
        <img
          src={course.thumbnailUrl}
          alt={course.title}
          className="w-full rounded-lg mb-6 max-h-80 object-cover"
        />
      )}

      <p className="text-[var(--color-text)] leading-relaxed mb-8">{course.description}</p>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4 border border-red-200">
          {error}
        </div>
      )}

      {enrollment ? (
        // Already enrolled and revisiting the details page — no code
        // shown here either, for free or paid. It's already unlocked.
        <div className="bg-white border border-[var(--color-border)] rounded-xl p-6">
          <p className="text-sm text-[var(--color-muted)] mb-4">You're enrolled in this course.</p>
          <Link to={`/courses/${id}/learn`} className="btn-primary inline-flex">
            Go to Course →
          </Link>
        </div>
      ) : !currentUser ? (
        <div>
          <button onClick={() => navigate("/register")} className="btn-primary">
            Login to Enroll
          </button>
          <p className="text-sm text-[var(--color-muted)] mt-4 max-w-md">
            Create a free account to enroll. Non-enrolled visitors can only see this basic
            course information.
          </p>
        </div>
      ) : isPaid ? (
        // Paid course, logged in, not yet enrolled — two paths shown
        // together: get the code (contact us), or enter it if you
        // already have one.
        <div className="space-y-4">
          <div className="bg-white border border-[var(--color-border)] rounded-xl p-6">
            <p className="font-semibold text-[var(--color-ink)] mb-2">
              This is a paid course — ${course.price}
            </p>
            <p className="text-sm text-[var(--color-muted)] mb-5 max-w-md">
              Don't have an access code yet? Contact us to arrange payment and we'll send
              you one.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href={emailHref} className="btn-primary">
                Email to Enroll
              </a>
              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                Message on Telegram
              </a>
              <Link to={contactPageHref} className="btn-outline">
                Use Contact Form
              </Link>
            </div>
          </div>

          <form
            onSubmit={handleRedeemCode}
            className="bg-white border border-[var(--color-border)] rounded-xl p-6"
          >
            <label className="block text-sm font-semibold text-[var(--color-ink)] mb-2">
              Already have a code?
            </label>
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Enter your access code"
                className="flex-1 min-w-[200px] rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              />
              <button type="submit" disabled={redeeming} className="btn-primary disabled:opacity-60">
                {redeeming ? "Checking..." : "Redeem Code"}
              </button>
            </div>
            {codeError && <p className="text-red-500 text-sm mt-2">{codeError}</p>}
          </form>
        </div>
      ) : (
        <div>
          <button
            onClick={handleFreeEnroll}
            disabled={enrolling}
            className="btn-primary disabled:opacity-60"
          >
            {enrolling ? "Please wait..." : "Enroll Free"}
          </button>
          <p className="text-sm text-[var(--color-muted)] mt-4 max-w-md">
            Enroll to unlock the video lesson, downloadable study materials, and quiz for
            this course.
          </p>
        </div>
      )}
    </div>
  );
}
