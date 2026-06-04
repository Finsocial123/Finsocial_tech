"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight } from "lucide-react";

import CareerBackground from "@/components/CareerBackground";

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/* -------------------------------------------------------------------------- */
/* INTERFACES                                 */
/* -------------------------------------------------------------------------- */

interface Feature {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}

interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
}

type ProcessStep = {
  id: number;
  title: string;
  description: string;
};

const FeatureCard = React.forwardRef<HTMLDivElement, Feature>(
  ({ icon, title, description }, ref) => {
    return (
      <div ref={ref} className="feature-card relative group w-80">
        <div
          className="
            relative p-8 pt-20 
            rounded-2xl border border-white/10 
            backdrop-blur-md bg-white/5
            flex flex-col items-center text-center 
            transition-transform duration-300 hover:-translate-y-2
          "
          style={
            {
              "--glow-opacity": 0,
              "--glow-color": "rgba(59, 130, 246, 0.8)",
            } as React.CSSProperties
          }
        >
          {/* Floating Icon */}
          <div
            className="
              glow-icon-wrapper absolute 
              -top-8
              left-1/2 -translate-x-1/2
              w-16 h-16 rounded-xl
              bg-gradient-to-br from-neutral-800 to-neutral-900 
              border border-white/5 flex items-center justify-center text-blue-400 
              overflow-hidden
              before:absolute before:inset-x-0 before:bottom-0 before:h-1/2 
              before:bg-[var(--glow-color)] before:blur-lg before:opacity-[var(--glow-opacity)]
            "
          >
            <div className="relative z-10 w-8 h-8">{icon}</div>
          </div>

          {/* Text */}
          <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>
          <p className="text-neutral-400 text-sm leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    );
  },
);

FeatureCard.displayName = "FeatureCard";

const JobCard = React.forwardRef<HTMLAnchorElement, Job>(
  ({ title, department, location, type }, ref) => {
    return (
      <a
        ref={ref}
        href={`/careers/${title.toLowerCase().replace(/\s/g, "-")}`}
        className="job-card bg-white/5 relative block p-6 rounded-xl border  border-white/10  backdrop-blur-md
                   transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/50 group opacity-0"
      >
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-semibold text-white group-hover:text-cyan-300 transition-colors">
            {title}
          </h3>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-6 h-6 text-neutral-500 group-hover:text-blue-400 transition-colors"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"
            />
          </svg>
        </div>

        <div className="space-y-2 text-white text-sm">
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-4 h-4 text-blue-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.902a48.627 48.627 0 018.232-4.408 60.426 60.426 0 00-.491-6.347m-15.482 0a5.971 5.971 0 007.5-2.936m-7.5 2.936a5.973 5.973 0 01-3.036-5.181m9.478-1.581a5.976 5.976 0 00-4.795-3.111M12 2.25A5.976 5.976 0 006.205 5.161L5.107 7.27M6.205 5.161a5.979 5.979 0 00-1.241 3.38m7.5-6.117a5.979 5.979 0 00-1.241 3.38M12 2.25c2.471 0 4.5 1.968 4.5 4.418ZM18.795 5.161L19.893 7.27m-1.098-2.109A5.976 5.976 0 0117.295 4.5c1.488 0 2.904.568 3.996 1.574m-1.098-2.109A5.973 5.973 0 0121 8.25c0 2.401-.97 4.571-2.571 6.122m-12.554 0A5.974 5.974 0 0112 11.25c2.401 0 4.571.97 6.122 2.571m-12.554 0A5.975 5.975 0 0012 11.25a5.975 5.975 0 00-4.571 2.571M12 14.25c-2.471 0-4.5 1.968-4.5 4.418L12 21.75l4.5-3.082c0-2.45-2.029-4.418-4.5-4.418z"
              />
            </svg>
            <span>{department}</span>
          </div>
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-4 h-4 text-blue-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
              />
            </svg>
            <span>{location}</span>
          </div>
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-4 h-4 text-blue-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{type}</span>
          </div>
        </div>
      </a>
    );
  },
);
JobCard.displayName = "JobCard";

const fadeIn = (targets: any, stagger = 0.15) =>
  gsap.to(targets, {
    autoAlpha: 1,
    y: 0,
    duration: 0.8,
    ease: "power3.out",
    stagger,
  });

const setHidden = (targets: any) => gsap.set(targets, { autoAlpha: 0, y: 40 });

const Page = () => {
  // --- REFS ---
  const heroRef = useRef<HTMLDivElement>(null);
  const heroTitle = useRef<HTMLHeadingElement>(null);
  const heroDesc = useRef<HTMLParagraphElement>(null);
  const heroBtn = useRef<HTMLButtonElement>(null);

  const featureSec = useRef<HTMLElement>(null);
  const featureHeading = useRef<HTMLHeadingElement>(null);
  const featureSub = useRef<HTMLParagraphElement>(null);
  const featureRefs = useRef<(HTMLDivElement | null)[]>([]);

  const jobsSec = useRef<HTMLElement>(null);
  const jobsHeading = useRef<HTMLHeadingElement>(null);
  const jobsSub = useRef<HTMLParagraphElement>(null);
  const jobRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const exploreRef = useRef<HTMLElement>(null);

  // Application Process Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);

  // --- DATA ---
  const features: Feature[] = [
    {
      id: "1",
      title: "Cutting-Edge Technology",
      description:
        "Work with the latest AI and blockchain technologies to solve complex AI challenges.",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
          />
        </svg>
      ),
    },
    {
      id: "2",
      title: "Comprehensive Benefits",
      description:
        "Enjoy competitive compensation, health benefits, and flexible work arrangements.",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418"
          />
        </svg>
      ),
    },
    {
      id: "3",
      title: "Growth Opportunities",
      description:
        "Continuous learning, career advancement, and professional development programs.",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22M5.25 7.5l3.5-3.5m-3.5 3.5h7.5"
          />
        </svg>
      ),
    },
    {
      id: "4",
      title: "Inclusive Culture",
      description:
        "Join a diverse team that values different perspectives and fosters collaboration.",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
          />
        </svg>
      ),
    },
    {
      id: "5",
      title: "Work-Life Balance",
      description:
        "Flexible schedules, remote work options, and respect for your personal time.",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
          />
        </svg>
      ),
    },
  ];

  const jobs: Job[] = [
    {
      id: "1",
      title: "Project Manager",
      department: "Engineering",
      location: "Remote / New York",
      type: "Full Time",
    },
    {
      id: "2",
      title: "AI Intern",
      department: "AI Research",
      location: "Remote",
      type: "Internship",
    },
    {
      id: "3",
      title: "AI Engineer",
      department: "Engineering",
      location: "Remote / San Francisco",
      type: "Full Time",
    },
    {
      id: "4",
      title: "Blockchain Senior Developer",
      department: "Engineering",
      location: "Remote / London",
      type: "Full Time",
    },
    {
      id: "5",
      title: "AI Senior Developer",
      department: "AI Research",
      location: "Remote / Berlin",
      type: "Full Time",
    },
    {
      id: "6",
      title: "DevOps Engineer",
      department: "Operations",
      location: "Remote / Singapore",
      type: "Full Time",
    },
  ];

  const steps: ProcessStep[] = [
    {
      id: 1,
      title: "Application",
      description:
        "Submit your application through our careers portal with your resume and cover letter.",
    },
    {
      id: 2,
      title: "Initial Review",
      description:
        "Our recruitment team will review your application and reach out if there's a potential match.",
    },
    {
      id: 3,
      title: "Interviews",
      description:
        "Participate in a series of interviews with team members and potential colleagues.",
    },
    {
      id: 4,
      title: "Technical Assessment",
      description:
        "Depending on the role, you may be asked to complete a technical assessment or case study.",
    },
    {
      id: 5,
      title: "Final Decision",
      description:
        "We'll make a decision and extend an offer to successful candidates.",
    },
  ];

  /* -------------------------- HERO ANIMATION ----------------------------- */
  useGSAP(
    () => {
      gsap.set([heroTitle.current, heroDesc.current, heroBtn.current], {
        autoAlpha: 0,
        y: 30,
      });

      gsap
        .timeline()
        .to(heroTitle.current, { autoAlpha: 1, y: 0, duration: 1 })
        .to(heroDesc.current, { autoAlpha: 1, y: 0, duration: 1 }, "-=0.6")
        .to(heroBtn.current, { autoAlpha: 1, y: 0, duration: 1 }, "-=0.6");
    },
    { scope: heroRef },
  );

  /* -------------------------- FEATURES ANIMATION ------------------------- */
  useGSAP(
    () => {
      setHidden([
        featureHeading.current,
        featureSub.current,
        featureRefs.current,
      ]);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: featureSec.current,
          start: "top 70%",
        },
      });

      tl.to(featureHeading.current, { autoAlpha: 1, y: 0, duration: 0.8 })
        .to(featureSub.current, { autoAlpha: 1, y: 0, duration: 0.8 }, "-=0.5")
        .add(() => fadeIn(featureRefs.current, 0.2), "-=0.4");

      // Glow loop
      gsap.timeline({ repeat: -1 }).to(".glow-icon-wrapper", {
        "--glow-opacity": 1,
        duration: 1,
        yoyo: true,
        repeat: 1,
        stagger: 2,
      });
    },
    { scope: featureSec },
  );

  /* ---------------------------- JOBS ANIMATION --------------------------- */
  useGSAP(
    () => {
      setHidden([jobsHeading.current, jobsSub.current, jobRefs.current]);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: jobsSec.current,
          start: "top 75%",
        },
      });

      tl.to(jobsHeading.current, { autoAlpha: 1, y: 0, duration: 0.8 })
        .to(jobsSub.current, { autoAlpha: 1, y: 0, duration: 0.8 }, "-=0.6")
        .add(() => fadeIn(jobRefs.current, 0.12), "-=0.4");
    },
    { scope: jobsSec },
  );

  /* ------------------------- APPLICATION PROCESS ANIM -------------------- */
  useGSAP(
    () => {
      // 1. Reset the refs array to keep it clean on re-renders
      cardsRef.current = cardsRef.current.slice(0, steps.length);

      // 2. The Animation with ScrollTrigger
      gsap.from(cardsRef.current, {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
        autoAlpha: 0, // handles both Opacity AND Visibility
        y: 60,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.3, // Reduced stagger slightly for better mobile UX
      });
    },
    { scope: containerRef },
  );

  // SVG PATH CALCULATION (Only active on desktop resizing)
  useEffect(() => {
    const updatePath = () => {
      if (!svgRef.current || !containerRef.current) return;
      // If mobile (hidden SVG), don't calculate
      if (getComputedStyle(svgRef.current).display === "none") return;

      const points = cardsRef.current
        .map((card) => {
          if (!card || !containerRef.current) return null;
          const rect = card.getBoundingClientRect();
          const containerRect = containerRef.current.getBoundingClientRect();

          // Get center point of each card relative to container
          const x = rect.left - containerRect.left + rect.width / 2;
          const y = rect.top - containerRect.top + rect.height / 2;

          return { x, y };
        })
        .filter((p): p is { x: number; y: number } => p !== null);

      if (points.length < 2) return;

      // Create smooth curve path
      let pathD = `M ${points[0].x} ${points[0].y}`;

      for (let i = 0; i < points.length - 1; i++) {
        const current = points[i];
        const next = points[i + 1];
        const controlX = (current.x + next.x) / 2;

        pathD += ` Q ${controlX} ${current.y}, ${controlX} ${
          (current.y + next.y) / 2
        }`;
        pathD += ` Q ${controlX} ${next.y}, ${next.x} ${next.y}`;
      }

      const path = svgRef.current.querySelector("path");
      if (path) {
        path.setAttribute("d", pathD);
      }
    };

    // Use requestAnimationFrame for smoother resize handling
    let raId: number;
    const onResize = () => {
      raId = requestAnimationFrame(updatePath);
    };

    window.addEventListener("resize", onResize);
    // Initial call
    const timer = setTimeout(updatePath, 200);

    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raId);
      clearTimeout(timer);
    };
  }, []);

  const handleExplore = () => {
    exploreRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <section className="relative">
        <CareerBackground />

        {/* HERO */}
        <section
          ref={heroRef}
          className="min-h-screen  flex flex-col items-center justify-center bg-black px-4 text-center"
        >
          <h2
            ref={heroTitle}
            className="text-4xl  md:text-6xl font-bold text-white opacity-0"
          >
            Join Our Team
          </h2>
          <p
            ref={heroDesc}
            className="mt-4 text-gray-300 text-lg md:text-xl max-w-xl opacity-0"
          >
            Be part of a team shaping the future of AI-powered finance.
          </p>
          <button
            ref={heroBtn}
            onClick={handleExplore}
            className="group mt-6 px-8 py-3 flex  items-center bg-blue-700 hover:bg-blue-600 text-white rounded-full opacity-0 transition-all duration-300 hover:translate-x-2 hover:gap-3"
          >
            <span>Explore Opportunities</span>

            {/* Wrapper div handles the Width animation (sliding open) */}
            <div className="w-0 overflow-hidden group-hover:w-6 transition-all duration-300 ease-out">
              {/* Icon handles the Opacity and Position animation */}
              <ArrowRight className="w-5 h-5 text-white -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300" />
            </div>
          </button>
        </section>

        {/* FEATURES */}
        <section ref={featureSec} className="py-20 bg-black px-4 text-center">
          <h2
            ref={featureHeading}
            className="text-3xl md:text-5xl font-bold text-white mb-4 opacity-0"
          >
            Why Join Finsocial AI
          </h2>
          <p
            ref={featureSub}
            className="text-lg text-neutral-400 max-w-2xl mx-auto opacity-0"
          >
            We offer more than a job — we offer a mission.
          </p>

          <div className="mt-14 flex flex-col items-center">
            <div className="flex flex-wrap justify-center gap-8">
              {features.slice(0, 3).map((f, i) => (
                <FeatureCard
                  key={f.id}
                  {...f}
                  ref={(el) => {
                    featureRefs.current[i] = el;
                  }}
                />
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-8 mt-10">
              {features.slice(3).map((f, i) => (
                <FeatureCard
                  key={f.id}
                  {...f}
                  ref={(el) => {
                    featureRefs.current[i + 3] = el;
                  }}
                />
              ))}
            </div>
          </div>
        </section>

        {/* JOBS */}
        <section
          ref={(el) => {
            jobsSec.current = el;
            exploreRef.current = el;
          }}
          className="py-24 bg-black px-4 text-center"
        >
          <h2
            ref={jobsHeading}
            className="text-3xl md:text-5xl font-bold text-white mb-4 opacity-0"
          >
            Open Positions
          </h2>
          <p
            ref={jobsSub}
            className="text-lg text-neutral-400 max-w-2xl mx-auto opacity-0"
          >
            Find the perfect role for your skills and passion.
          </p>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {jobs.map((job, i) => (
              <JobCard
                key={job.id}
                {...job}
                ref={(el) => {
                  jobRefs.current[i] = el;
                }}
              />
            ))}
          </div>
        </section>

        {/* APPLICATION PROCESS (RESPONSIVE) */}
        <section className=" min-h-screen w-full py-24 px-4 flex flex-col items-center justify-center text-white relative">
          <div className="text-center mb-10 space-y-3">
            <h2 className="lg:text-4xl text-xl md:text-5xl font-bold tracking-tight">
              Our Application Process
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed">
              We've designed a straightforward process to help you find your
              place in our team.
            </p>
          </div>

          {/* Container: 
          - On Mobile: flex-col (vertical stack)
          - On Desktop (md+): flex-row with wrap (zig-zag)
        */}
          <div
            ref={containerRef}
            className="relative flex flex-col md:flex-row md:flex-wrap items-center justify-center gap-8 max-w-7xl mx-auto w-full"
          >
            <div className="absolute top-0 bottom-0 left-1/2 w-0.5 border-l-2 border-dashed border-gray-700/50 -translate-x-1/2 md:hidden"></div>

            {/* DESKTOP CONNECTING SVG LINE:
             Hidden on mobile, visible on medium screens and up.
          */}
            <svg
              ref={svgRef}
              className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
              style={{ zIndex: 0 }}
            >
              <path
                d=""
                fill="none"
                stroke="url(#gradient)"
                strokeWidth="2"
                strokeDasharray="8 8"
                opacity="0.4"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="50%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
            </svg>

            {steps.map((step, index) => {
              const isEven = index % 2 === 0;

              return (
                <div
                  key={step.id}
                  ref={(el) => {
                    cardsRef.current[index] = el;
                  }}
                  className={`
                  relative z-10 flex flex-col items-center group
                  w-full max-w-sm md:w-[260px]
                  mb-16 last:mb-0 md:mb-0
                  ${isEven ? "md:mt-0 md:mb-32" : "md:mt-32 md:mb-0"}
                `}
                >
                  {/* Title Box */}
                  <div className="absolute -top-7 z-20 bg-[#1d2d44] border-t border-l border-r border-gray-800 px-6 py-4 rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                    <h3 className="text-white font-bold text-lg whitespace-nowrap">
                      {step.title}
                    </h3>
                  </div>

                  {/* Content Box */}
                  <div className="w-full h-full backdrop-blur-md bg-white/5 border border-gray-800/80 rounded-2xl p-6 pt-14 flex items-center justify-center text-center shadow-2xl relative">
                    <div className="absolute inset-0  rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                    <p className="text-gray-400 text-sm leading-relaxed font-medium">
                      {step.description}
                    </p>
                  </div>

                  {/* Step Number Circle */}
                  <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg z-20">
                    {index + 1}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </section>
    </>
  );
};

export default Page;
