// src/pages/student/Learn.jsx
//
// New file. This is the page enrolled students land on to actually
// take a course: Video -> Study Materials -> Quiz, in that order.
// Route to add in App.jsx: /courses/:id/learn

import { useState, useEffect } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { getCourseById } from "../../firebase/courses";
import { useAuth } from "../../context/AuthContext";
import { getEnrollment, saveQuizScore } from "../../firebase/enrollments";

// Figures out how a video URL should be played. YouTube and Google Drive
// links are viewer pages, not raw files, so they need an <iframe>. A
// direct file link (e.g. a Firebase Storage .mp4 URL) plays fine in a
// plain <video> tag.
function getVideoEmbed(url) {
  if (!url) return null;

  const youtubeMatch = url.match(
    /(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([\w-]+)/
  );
  if (youtubeMatch) {
    return { type: "iframe", src: `https://www.youtube.com/embed/${youtubeMatch[1]}` };
  }

  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (driveMatch) {
    return { type: "iframe", src: `https://drive.google.com/file/d/${driveMatch[1]}/preview` };
  }

  // Fallback: assume it's a direct video file link
  return { type: "video", src: url };
}

export default function Learn() {
  const { id } = useParams();
  const { currentUser } = useAuth();

  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);

  // Quiz state: selected option index per question
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    async function load() {
      try {
        const courseData = await getCourseById(id);
        setCourse(courseData);

        if (currentUser) {
          const enrollmentData = await getEnrollment(currentUser.uid, id);
          setEnrollment(enrollmentData);

          // If they already completed the quiz before, restore their result
          if (enrollmentData?.quizScore != null) {
            setScore(enrollmentData.quizScore);
            setSubmitted(true);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, currentUser]);

  if (loading) {
    return <p className="text-center py-16 text-[var(--color-muted)]">Loading...</p>;
  }

  // Not logged in, or logged in but never enrolled — send them back to
  // the course details page instead of showing locked content.
  if (!currentUser || !enrollment) {
    return <Navigate to={`/courses/${id}`} replace />;
  }

  if (!course) {
    return <p className="text-center py-16 text-[var(--color-muted)]">Course not found.</p>;
  }

  const quiz = course.quiz || [];

  function handleSelect(qIndex, optionIndex) {
    if (submitted) return; // lock answers after submitting
    setAnswers((prev) => ({ ...prev, [qIndex]: optionIndex }));
  }

  async function handleSubmitQuiz() {
    let correctCount = 0;
    quiz.forEach((q, i) => {
      if (answers[i] === q.correctIndex) correctCount++;
    });
    setScore(correctCount);
    setSubmitted(true);

    try {
      await saveQuizScore(enrollment.id, correctCount, quiz.length);
    } catch (err) {
      console.error("Failed to save quiz score:", err);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link to={`/courses/${id}`} className="text-[var(--color-primary)] text-sm hover:underline">
        ← Back to Course Details
      </Link>

      <h1 className="text-3xl font-bold text-[var(--color-ink)] mt-4 mb-8">{course.title}</h1>

      {/* 1. Video */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-[var(--color-ink)] mb-4">1. Video Lesson</h2>
        {(() => {
          const embed = getVideoEmbed(course.videoUrl);
          if (!embed) {
            return (
              <p className="text-sm text-[var(--color-muted)]">
                No video has been added for this course yet.
              </p>
            );
          }
          return (
            <div className="aspect-video bg-black rounded-lg overflow-hidden">
              {embed.type === "iframe" ? (
                <iframe
                  src={embed.src}
                  className="w-full h-full"
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                  title="Course video"
                />
              ) : (
                <video src={embed.src} controls className="w-full h-full" />
              )}
            </div>
          );
        })()}
      </section>

      {/* 2. Lesson content: text/image blocks the admin added */}
      {course.contentBlocks?.length > 0 && (
        <section className="mb-12">
          <h2 className="text-xl font-bold text-[var(--color-ink)] mb-4">2. Lesson Content</h2>
          <div className="space-y-6">
            {course.contentBlocks.map((block, i) =>
              block.type === "image" ? (
                <figure key={i}>
                  <img
                    src={block.url}
                    alt={block.caption || `Lesson image ${i + 1}`}
                    className="w-full rounded-lg"
                  />
                  {block.caption && (
                    <figcaption className="text-sm text-[var(--color-muted)] mt-2">
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              ) : (
                <p key={i} className="text-[var(--color-text)] leading-relaxed whitespace-pre-wrap">
                  {block.text}
                </p>
              )
            )}
          </div>
        </section>
      )}

      {/* 3. Study materials */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-[var(--color-ink)] mb-4">3. Study Materials</h2>
        {course.materials?.length > 0 ? (
          <ul className="space-y-2">
            {course.materials.map((m, i) => (
              <li key={i}>
                <a
                  href={m.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--color-primary)] font-medium text-sm hover:underline"
                >
                  {m.name || `Download material ${i + 1}`}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[var(--color-muted)]">
            No study materials have been added yet.
          </p>
        )}
      </section>

      {/* 4. Quiz */}
      <section>
        <h2 className="text-xl font-bold text-[var(--color-ink)] mb-4">4. Quiz</h2>
        {quiz.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)]">
            No quiz has been added for this course yet.
          </p>
        ) : (
          <div className="space-y-8">
            {quiz.map((q, qIndex) => (
              <div
                key={qIndex}
                className="bg-white border border-[var(--color-border)] rounded-xl p-5"
              >
                <p className="font-semibold text-[var(--color-ink)] mb-3">
                  {qIndex + 1}. {q.question}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, optIndex) => {
                    const isSelected = answers[qIndex] === optIndex;
                    const isCorrect = optIndex === q.correctIndex;
                    let style = "border-[var(--color-border)]";
                    if (submitted) {
                      if (isCorrect) style = "border-emerald-500 bg-emerald-50";
                      else if (isSelected) style = "border-red-400 bg-red-50";
                    } else if (isSelected) {
                      style = "border-[var(--color-primary)] bg-[var(--color-primary)]/5";
                    }
                    return (
                      <button
                        key={optIndex}
                        type="button"
                        onClick={() => handleSelect(qIndex, optIndex)}
                        className={`w-full text-left text-sm px-4 py-2.5 rounded-lg border transition-colors ${style}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {!submitted ? (
              <button onClick={handleSubmitQuiz} className="btn-primary">
                Submit Quiz
              </button>
            ) : (
              <div className="bg-white border border-[var(--color-border)] rounded-xl p-6 text-center">
                <p className="text-lg font-bold text-[var(--color-ink)]">
                  You scored {score} / {quiz.length}
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
