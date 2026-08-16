// src/pages/public/Home.jsx

import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { getAllCourses } from "../../firebase/courses";
import { getCollectionCount } from "../../firebase/stats";
import { getPopularCourses } from "../../firebase/enrollments";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { db } from "../../firebase/config";

// Same scroll-reveal wrapper used on the About page, for a consistent feel.
function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

// Small flame-style SVG used on the "enrolled" badge — kept as a simple
// line icon rather than an emoji so it matches the rest of the site.
function FlameIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2c1 3-2 4-2 7a3 3 0 0 0 6 0c0-1-.4-1.8-.8-2.5 2 1 3.8 3.3 3.8 6.5a7 7 0 1 1-14 0c0-4.5 3-6 4-8 .6-1.2 1-2 3-3Z" />
    </svg>
  );
}

// Centered section heading used across the page — eyebrow label, large
// title, small accent underline. Replaces plain left-aligned text headers.
function SectionHeading({ eyebrow, title, subtitle }) {
  return (
    <div className="text-center max-w-2xl mx-auto mb-12">
      {eyebrow && (
        <span className="inline-block font-mono text-xs font-semibold uppercase tracking-widest text-[var(--color-primary)] mb-3">
          {eyebrow}
        </span>
      )}
      <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--color-ink)] mb-3">
        {title}
      </h2>
      <div className="w-12 h-1 bg-[var(--color-accent)] rounded-full mx-auto mb-4" />
      {subtitle && (
        <p className="text-[var(--color-muted)] text-sm sm:text-base">{subtitle}</p>
      )}
    </div>
  );
}

const heroSlides = [
  {
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80",
    title: "Improve Your English, One Lesson at a Time",
    subtitle: "Structured courses in Grammar, Speaking, Listening, Reading & Writing for every level.",
  },
  {
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1600&q=80",
    title: "Learn English with Confidence",
    subtitle: "Join students building real English skills through practical and clear lessons.",
  },
  {
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1600&q=80",
    title: "Master English at Your Own Pace",
    subtitle: "From Beginner to Advanced — clear learning paths designed for real progress.",
  },
];

const TESTIMONIAL_QUOTES = [
  "The courses are clear and well structured. I improved my speaking confidence quickly.",
  "I needed practical English for work. The lessons were easy to follow after a long day.",
  "Grammar used to be confusing, but the step-by-step lessons made it much easier.",
  "I like learning at my own pace. The materials and quizzes help me check my progress.",
  "The instructor explains things clearly. I feel more confident using English every day.",
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [stats, setStats] = useState({ students: 0, courses: 0, enrollments: 0 });
  const [popularCourses, setPopularCourses] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [instructor, setInstructor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setInterval(() => {
      setCurrentSlide((p) => (p + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [students, coursesCount, enrollmentsCount, allCourses, popular] =
          await Promise.all([
            getCollectionCount("users"),
            getCollectionCount("courses"),
            getCollectionCount("enrollments"),
            getAllCourses(),
            getPopularCourses(3),
          ]);

        setStats({
          students: students || 0,
          courses: coursesCount || 0,
          enrollments: enrollmentsCount || 0,
        });

        const published = (allCourses || []).filter((c) => c.status === "Published");

        // Cross-reference real enrollment counts with course data.
        let topCourses = popular
          .map((p) => {
            const course = published.find((c) => c.id === p.courseId);
            return course ? { ...course, enrollCount: p.count } : null;
          })
          .filter(Boolean);

        // Fallback for a brand-new platform with no enrollments yet —
        // show the most recent published courses instead of an empty section.
        if (topCourses.length === 0) {
          topCourses = published.slice(0, 3).map((c) => ({ ...c, enrollCount: 0 }));
        }

        setPopularCourses(topCourses);

        // Build testimonials from real enrollments + user profiles
        const enrollSnap = await getDocs(query(collection(db, "enrollments"), limit(20)));
        const enrollments = enrollSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

        const usersSnap = await getDocs(collection(db, "users"));
        const usersMap = {};
        usersSnap.docs.forEach((d) => {
          usersMap[d.id] = d.data();
        });

        // The instructor is the site admin — pull their saved profile
        // photo automatically instead of hardcoding a separate image.
        const adminUser = Object.values(usersMap).find((u) => u.role === "admin");
        if (adminUser) {
          setInstructor({
            name: adminUser.name || "Devou Sat",
            photoUrl: adminUser.photoUrl || null,
          });
        }

        const built = [];
        const seen = new Set();

        for (const en of enrollments) {
          if (built.length >= 6) break;
          if (!en.userId || seen.has(en.userId)) continue;
          const user = usersMap[en.userId];
          if (!user || user.role === "admin") continue;

          seen.add(en.userId);
          built.push({
            name: user.name || "Student",
            role: en.courseTitle ? `Student · ${en.courseTitle}` : "EnglishHub Student",
            text: TESTIMONIAL_QUOTES[built.length % TESTIMONIAL_QUOTES.length],
            photo: user.photoUrl || null,
          });
        }

        setTestimonials(built);
      } catch (err) {
        console.error("Failed to load home data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadHomeData();
  }, []);

  // Duplicate the testimonial list so the marquee can loop seamlessly
  const marqueeItems = testimonials.length > 0 ? [...testimonials, ...testimonials] : [];

  return (
    <div className="bg-[var(--color-bg)] overflow-x-hidden">
      {/* HERO */}
      <section className="relative h-[80vh] min-h-[520px] max-h-[760px] overflow-hidden">
        {heroSlides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? "opacity-100" : "opacity-0"
            }`}
          >
            <img src={slide.image} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-[var(--color-ink)]/70" />
          </div>
        ))}

        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 w-full">
            <div className="max-w-xl">
              <h1 className="font-[var(--font-display)] text-4xl sm:text-5xl font-extrabold text-white leading-tight mb-5">
                {heroSlides[currentSlide].title}
              </h1>
              <p className="text-base sm:text-lg text-white/85 mb-8 leading-relaxed">
                {heroSlides[currentSlide].subtitle}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/courses" className="btn-primary">
                  Browse Courses
                </Link>
                <Link to="/register" className="btn-accent">
                  Register Free
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`h-2 rounded-full transition-all ${
                i === currentSlide ? "w-7 bg-white" : "w-2 bg-white/50"
              }`}
            />
          ))}
        </div>
      </section>

      {/* STATS */}
      <section className="py-10 border-b border-[var(--color-border)] bg-white">
        <div className="max-w-4xl mx-auto px-4 grid grid-cols-3 gap-4 text-center">
          {[
            { label: "Students", value: stats.students },
            { label: "Courses", value: stats.courses },
            { label: "Enrollments", value: stats.enrollments },
          ].map((item) => (
            <div key={item.label}>
              <p className="font-[var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--color-primary)]">
                {loading ? "—" : item.value}
              </p>
              <p className="text-xs sm:text-sm text-[var(--color-muted)] mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WHY LEARN */}
      <section className="py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Reveal>
            <SectionHeading
              eyebrow="Why EnglishHub"
              title="Why Learn With Us"
              subtitle="Clear structure, practical lessons, support for every level."
            />
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              {
                title: "Structured Courses",
                desc: "From Beginner to Advanced — a clear path across core English skills.",
              },
              {
                title: "Expert Instruction",
                desc: "Learn from a TEFL-qualified instructor with real classroom experience.",
              },
              {
                title: "Learn Anywhere",
                desc: "Study on desktop, tablet, or phone at your own pace.",
              },
            ].map((item, i) => (
              <Reveal key={item.title} delay={i * 100}>
                <div className="rounded-2xl border border-[var(--color-border)] bg-white p-7 h-full">
                  <h3 className="font-[var(--font-display)] font-bold text-[var(--color-ink)] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--color-text)] leading-relaxed">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR COURSES */}
      <section className="py-16 sm:py-20 bg-white border-y border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Reveal>
            <SectionHeading
              eyebrow="Trending Now"
              title="Popular Courses"
              subtitle="The most enrolled courses on the platform."
            />
          </Reveal>

          {loading ? (
            <p className="text-center text-[var(--color-muted)] text-sm">Loading...</p>
          ) : popularCourses.length === 0 ? (
            <p className="text-center text-[var(--color-muted)] text-sm">
              No published courses yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {popularCourses.map((course, i) => (
                <Reveal key={course.id} delay={i * 100}>
                  <div className="bg-white rounded-2xl border border-[var(--color-border)] overflow-hidden flex flex-col h-full shadow-sm hover:shadow-md transition-shadow">
                    <div className="relative aspect-[16/10] bg-[var(--color-bg)] overflow-hidden">
                      {course.thumbnailUrl ? (
                        <img
                          src={course.thumbnailUrl}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[var(--color-muted)] text-sm">
                          No image
                        </div>
                      )}

                      {/* Enrollment badge */}
                      <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/95 backdrop-blur-sm text-[var(--color-primary)] text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
                        {course.enrollCount > 0 ? (
                          <>
                            <FlameIcon />
                            {course.enrollCount} enrolled
                          </>
                        ) : (
                          <span className="text-[var(--color-accent)]">New</span>
                        )}
                      </div>
                    </div>

                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                          {course.level}
                        </span>
                        <span className="text-[11px] font-semibold text-[var(--color-muted)]">
                          {course.type === "Paid" ? `$${course.price}` : "Free"}
                        </span>
                      </div>
                      <h3 className="font-[var(--font-display)] font-bold text-[var(--color-ink)] mb-1 line-clamp-1">
                        {course.title}
                      </h3>
                      <p className="text-sm text-[var(--color-muted)] line-clamp-2 mb-4 flex-1">
                        {course.description}
                      </p>
                      <Link
                        to={`/courses/${course.id}`}
                        className="text-center text-sm font-semibold py-2.5 rounded-xl bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)] transition-colors"
                      >
                        View Course
                      </Link>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-[var(--color-primary)] text-sm font-semibold hover:underline"
            >
              View all courses →
            </Link>
          </div>
        </div>
      </section>

      {/* INSTRUCTOR — just a photo and description, no card wrapper */}
      <section className="py-16 sm:py-20 bg-white border-y border-[var(--color-border)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <Reveal>
            <SectionHeading eyebrow="Meet Your Instructor" title="Taught by Someone Who Cares" />
          </Reveal>

          <Reveal delay={100} className="flex flex-col items-center text-center">
            {instructor?.photoUrl ? (
              <img
                src={instructor.photoUrl}
                alt={instructor.name}
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover shadow-md mb-5"
              />
            ) : (
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center text-3xl font-bold shadow-md mb-5">
                {(instructor?.name || "T").charAt(0).toUpperCase()}
              </div>
            )}
            <p className="font-[var(--font-display)] font-bold text-[var(--color-ink)] text-lg mb-1">
              {instructor?.name || "Devou Sat"}
            </p>
            <p className="text-sm text-[var(--color-primary)] font-semibold mb-5">
              English Instructor
            </p>
            <p className="text-[var(--color-text)] leading-relaxed max-w-xl">
              I graduated with a TEFL degree from the prestigious Institute of Foreign
              Languages (IFL) of Cambodia, and I have 3 years of teaching experience. I
              focus on clear explanations, practical practice, and helping students build
              real confidence in English.
            </p>
          </Reveal>
        </div>
      </section>

      {/* TESTIMONIALS — continuous sliding marquee */}
      <section className="py-16 sm:py-20 overflow-hidden">
        <Reveal className="max-w-6xl mx-auto px-4 sm:px-6">
          <SectionHeading
            eyebrow="Testimonials"
            title="What Students Say"
            subtitle="From learners enrolled on EnglishHub."
          />
        </Reveal>

        {loading ? (
          <p className="text-center text-[var(--color-muted)] text-sm">Loading...</p>
        ) : testimonials.length === 0 ? (
          <p className="text-center text-[var(--color-muted)] text-sm">
            Student stories will appear here as enrollments grow.
          </p>
        ) : (
          <div className="relative">
            {/* Fade edges so cards don't hard-cut at the screen boundary */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[var(--color-bg)] to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[var(--color-bg)] to-transparent z-10" />

            <div className="flex gap-6 marquee-track hover:[animation-play-state:paused]">
              {marqueeItems.map((t, i) => (
                <div
                  key={i}
                  className="w-[300px] sm:w-[340px] shrink-0 bg-white rounded-2xl border border-[var(--color-border)] p-6 shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-4">
                    {t.photo ? (
                      <img
                        src={t.photo}
                        alt={t.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center font-bold">
                        {t.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-[var(--color-ink)] text-sm">{t.name}</p>
                      <p className="text-xs text-[var(--color-muted)]">{t.role}</p>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--color-text)] leading-relaxed">"{t.text}"</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Marquee animation — scrolls the duplicated list one full width,
            then loops seamlessly. Pauses on hover via the class above. */}
        <style>{`
          .marquee-track {
            width: max-content;
            animation: marquee-scroll 30s linear infinite;
          }
          @keyframes marquee-scroll {
            from { transform: translateX(0); }
            to { transform: translateX(-50%); }
          }
        `}</style>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 bg-white border-t border-[var(--color-border)]">
        <Reveal className="max-w-xl mx-auto px-4 text-center">
          <span className="inline-block font-mono text-xs font-semibold uppercase tracking-widest text-[var(--color-primary)] mb-3">
            Get Started
          </span>
          <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--color-ink)] mb-3">
            Start Your English Journey Today
          </h2>
          <div className="w-12 h-1 bg-[var(--color-accent)] rounded-full mx-auto mb-4" />
          <p className="text-sm text-[var(--color-muted)] mb-6">
            Create a free account to enroll in courses and track your progress.
          </p>
          <Link to="/register" className="btn-accent inline-flex">
            Get Started Free
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
