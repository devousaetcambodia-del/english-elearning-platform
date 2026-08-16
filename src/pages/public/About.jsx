// src/pages/public/About.jsx

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

// Lightweight scroll-reveal wrapper — fades/slides content in once it
// enters the viewport. No animation library required.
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

const skills = [
  {
    name: "Grammar",
    desc: "Build a solid foundation with clear, structured explanations.",
    img: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=700&q=80",
  },
  {
    name: "Vocabulary",
    desc: "Expand your word bank through context, not memorization.",
    img: "https://images.unsplash.com/photo-1519452575417-564c1401ecc0?w=700&q=80",
  },
  {
    name: "Reading",
    desc: "Practice with real texts that build comprehension naturally.",
    img: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=700&q=80",
  },
  {
    name: "Writing",
    desc: "Develop clarity and structure in written communication.",
    img: "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=700&q=80",
  },
  {
    name: "Listening",
    desc: "Train your ear with authentic spoken English.",
    img: "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=700&q=80",
  },
  {
    name: "Speaking",
    desc: "Gain confidence through guided conversation practice.",
    img: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80",
  },
];

const approach = [
  { n: "01", title: "Learn", body: "Study structured lessons and clear explanations." },
  { n: "02", title: "Practice", body: "Apply your knowledge through exercises and activities." },
  { n: "03", title: "Test", body: "Check your understanding with interactive quizzes." },
  { n: "04", title: "Improve", body: "Review your mistakes and track your progress." },
];

export default function About() {
  return (
    <div className="bg-[var(--color-bg)]">
      {/* SECTION 1 — HERO */}
      <section className="section-container pt-20 pb-24 grid md:grid-cols-2 gap-14 items-center">
        <Reveal>
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1000&q=80"
            alt="Students learning English together"
            className="w-full h-[420px] object-cover"
          />
        </Reveal>
        <Reveal delay={150}>
          <h1 className="font-[var(--font-display)] text-4xl md:text-5xl font-extrabold text-[var(--color-ink)] leading-[1.1] mb-6">
            Learn English. Build Confidence. Open New Doors.
          </h1>
          <p className="text-lg text-[var(--color-text)] leading-relaxed mb-9 max-w-md">
            We help learners develop practical English skills through
            engaging lessons, meaningful practice, and a learning experience
            designed for real-world communication.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/register" className="btn-primary">
              Start Learning
            </Link>
            <Link to="/courses" className="btn-outline">
              Explore Courses
            </Link>
          </div>
        </Reveal>
      </section>

      {/* SECTION 2 — OUR STORY */}
      <section className="section-container py-24 grid md:grid-cols-2 gap-14 items-center">
        <Reveal className="order-2 md:order-1">
          <span className="text-sm font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            Our Story
          </span>
          <h2 className="font-[var(--font-display)] text-3xl md:text-4xl font-extrabold text-[var(--color-ink)] mt-3 mb-6">
            Built around how people actually learn.
          </h2>
          <p className="text-[var(--color-text)] leading-relaxed mb-12 max-w-md">
            Learning English should be more than memorizing vocabulary and
            grammar rules. Our platform was created to provide learners with
            a practical, engaging, and structured way to improve their
            English and build confidence.
          </p>

          <div className="space-y-6">
            {[
              ["01", "An Idea"],
              ["02", "A Learning Platform"],
              ["03", "A Growing Community"],
            ].map(([num, label]) => (
              <div key={num} className="flex items-baseline gap-5 border-t border-[var(--color-border)] pt-4">
                <span className="font-[var(--font-display)] text-2xl font-extrabold text-[var(--color-primary)]">
                  {num}
                </span>
                <span className="text-[var(--color-ink)] font-semibold">{label}</span>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={150} className="order-1 md:order-2">
          <img
            src="https://images.unsplash.com/photo-1513258496099-48168024aec0?w=1000&q=80"
            alt="Student studying English"
            className="w-full h-[480px] object-cover"
          />
        </Reveal>
      </section>

      {/* SECTION 3 — MISSION + SKILLS */}
      <section className="bg-white py-24">
        <div className="section-container">
          <Reveal className="max-w-2xl mb-16">
            <span className="text-sm font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              Our Mission
            </span>
            <h2 className="font-[var(--font-display)] text-3xl md:text-4xl font-extrabold text-[var(--color-ink)] mt-3">
              Making English learning accessible, practical, and engaging.
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
            {skills.map((s, i) => (
              <Reveal key={s.name} delay={i * 80}>
                <img
                  src={s.img}
                  alt={s.name}
                  className={`w-full object-cover mb-5 ${
                    i % 3 === 1 ? "h-64" : "h-52"
                  }`}
                />
                <h3 className="font-[var(--font-display)] text-lg font-bold text-[var(--color-ink)] mb-1.5">
                  {s.name}
                </h3>
                <p className="text-sm text-[var(--color-muted)] leading-relaxed max-w-xs">
                  {s.desc}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4 — LEARNING APPROACH */}
      <section className="section-container py-24">
        <Reveal className="max-w-xl mb-16">
          <span className="text-sm font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            How It Works
          </span>
          <h2 className="font-[var(--font-display)] text-3xl md:text-4xl font-extrabold text-[var(--color-ink)] mt-3">
            Our Learning Approach
          </h2>
        </Reveal>

        <div className="grid md:grid-cols-[1fr_1.1fr] gap-16 items-start">
          {/* Timeline */}
          <div className="flex flex-col md:flex-row gap-10 md:gap-0 relative">
            {approach.map((step, i) => (
              <Reveal
                key={step.n}
                delay={i * 120}
                className="flex-1 relative md:px-6 first:md:pl-0 last:md:pr-0"
              >
                {i > 0 && (
                  <div className="hidden md:block absolute top-6 left-0 w-full h-px bg-[var(--color-border)] -translate-x-1/2" />
                )}
                <span className="font-[var(--font-display)] text-4xl font-extrabold text-[var(--color-primary)]/25 block mb-3">
                  {step.n}
                </span>
                <h3 className="font-[var(--font-display)] text-lg font-bold text-[var(--color-ink)] mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-[var(--color-muted)] leading-relaxed">
                  {step.body}
                </p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={200}>
            <img
              src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900&q=80"
              alt="Student practicing English"
              className="w-full h-80 object-cover"
            />
          </Reveal>
        </div>
      </section>

      {/* SECTION 5 — VISION + FINAL CTA */}
      <section className="relative py-32 mt-8 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80"
          alt="Students communicating in English"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[var(--color-ink)]/80" />

        <Reveal className="relative section-container text-center max-w-2xl mx-auto">
          <span className="text-sm font-semibold uppercase tracking-wider text-white/70">
            Our Vision
          </span>
          <p className="text-white text-lg leading-relaxed mt-4 mb-14">
            We envision a learning environment where anyone can develop the
            English skills and confidence they need for education, career
            opportunities, and everyday communication.
          </p>

          <h2 className="font-[var(--font-display)] text-3xl md:text-5xl font-extrabold text-white leading-tight mb-4">
            Your English Journey Starts Here.
          </h2>
          <p className="text-white/70 mb-10">
            Learn. Practice. Improve. Grow.
          </p>
          <Link to="/register" className="btn-accent">
            Start Learning
          </Link>
        </Reveal>
      </section>
    </div>
  );
}