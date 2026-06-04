"use client";
import React, { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const Welcome = () => {
  const [activeSection, setActiveSection] = useState("Corporate Overview");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [index, setIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const mainContentRef = useRef<HTMLDivElement>(null);
  const corporateNewsRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const gifs = [
    { src: "/assets/Landing/gif1.gif", heading: "Innovate with AI" },
    { src: "/assets/Landing/gif2.gif", heading: "One Click" },
    { src: "/assets/Landing/gif3.gif", heading: "Custom Integration" },
    { src: "/assets/Landing/gif4.gif", heading: "One Platform" },
    { src: "/assets/Landing/gif5.gif", heading: "Social Trading" },
    { src: "/assets/Landing/gif6.gif", heading: "Voice and Video Assistant" },
  ];

  useEffect(() => {
    if (!imageRef.current || !headingRef.current) return;

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0 });

    gifs.forEach((gif, i) => {
      tl.to(imageRef.current, {
        opacity: 0,
        duration: 0.8,
        ease: "power2.inOut",
      });
      tl.to(
        headingRef.current,
        {
          opacity: 0,
          y: -20,
          duration: 0.6,
          ease: "power2.inOut",
        },
        "<"
      );

      tl.call(() => {
        setIndex((prev) => (prev + 1) % gifs.length);
      });

      tl.to(imageRef.current, {
        opacity: 1,
        duration: 0.8,
        ease: "power2.inOut",
      });
      tl.to(
        headingRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.inOut",
        },
        "<"
      );

      tl.to({}, { duration: 2.5 });
    });

    // ✅ proper cleanup
    return () => {
      tl.kill();
    };
  }, []);

  const handleNavMouseEnter = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const siblings =
      e.currentTarget.parentElement?.parentElement?.children || [];
    Array.from(siblings).forEach((li) => {
      if (li !== e.currentTarget.parentElement) {
        (li as HTMLElement).style.filter = "blur(3px)";
      }
    });
  };

  const handleNavMouseLeave = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const siblings =
      e.currentTarget.parentElement?.parentElement?.children || [];
    Array.from(siblings).forEach((li) => {
      (li as HTMLElement).style.filter = "";
    });
  };

  return (
    <>
      <style jsx>{`
        html {
          scroll-behavior: smooth;
        }

        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        body {
          overscroll-behavior: none;
        }

        .logo-glow {
          filter: drop-shadow(0 0 20px rgba(59, 130, 246, 0.5));
        }

        .smooth-container {
          will-change: transform;
          transform: translateZ(0);
          backface-visibility: hidden;
          perspective: 1000px;
        }

        /* Prevent browser extensions from adding attributes */
        input[data-form-type],
        input[data-lpignore],
        input[data-form-processed] {
          /* Empty rule to suppress hydration warnings */
        }
      `}</style>

      <div
        ref={containerRef}
        // ✅ FIX 1: Removed h-screen & overflow-hidden for mobile. Added lg: prefix.
        className=" min-h-screen relative z-20 -top-7 flex items-center justify-center w-full h-full pointer-events-none"
      >
        {/* Dashboard Layout - Final state */}
        <div
          ref={dashboardRef}
          // ✅ FIX 2: Made positioning relative on mobile, absolute on desktop. Added padding for mobile.
          className="relative lg:absolute top-5 lg:inset-0 text-white flex lg:pt-16 pb-8 lg:py-0 lg:items-center lg:justify-center p-0 lg:p-4"
        >
          {/* Responsive container: Fullscreen mobile, Boxed desktop */}
          <div
            // ✅ FIX 3: Removed h-full and overflow-y-auto for mobile. Added lg: prefixes.
            className="w-full h-auto lg:w-10/12 lg:h-5/6  lg:rounded-3xl flex flex-col lg:flex-row overflow-hidden backdrop-blur-md pointer-events-auto"
          >
            {/* Left Sidebar Navigation */}
            <div
              ref={sidebarRef}
              className="w-full hidden  lg:w-80 flex-shrink-0  backdrop-blur-md border-b lg:border-r lg:border-b-0 border-gray-700/40 p-6 lg:flex flex-col"
            >
              <div className="mb-8">
                <div className="flex items-center mb-6">
                  <h1 className="text-lg lg:text-xl font-bold text-white">
                    TABLE OF CONTENTS
                  </h1>
                </div>
              </div>

              <div className="mb-2">
                <nav>
                  <ul className="space-y-1 lg:space-y-0">
                    <li key="products">
                      <a
                        href="/products"
                        className="group text-white font-medium hover:text-white text-xl lg:text-xl transition-all duration-300 ease-out block relative"
                        onMouseEnter={handleNavMouseEnter}
                        onMouseLeave={handleNavMouseLeave}
                      >
                        <span className="group-hover:translate-x-2 transition-transform duration-300 ease-out inline-block relative">
                          Product
                        </span>
                      </a>
                    </li>

                    <li key="hindai">
                      <a
                        href="/"
                        className="group text-white font-medium hover:text-white text-xl lg:text-xl transition-all duration-300 ease-out block relative"
                        onMouseEnter={handleNavMouseEnter}
                        onMouseLeave={handleNavMouseLeave}
                      >
                        <span className="group-hover:translate-x-2 transition-transform duration-300 ease-out inline-block relative">
                          HindAI
                        </span>
                      </a>
                    </li>
                    <li key="investors">
                      <a
                        href="/investor"
                        className="group text-white font-medium hover:text-white text-xl lg:text-xl transition-all duration-300 ease-out block relative"
                        onMouseEnter={handleNavMouseEnter}
                        onMouseLeave={handleNavMouseLeave}
                      >
                        <span className="group-hover:translate-x-2 transition-transform duration-300 ease-out inline-block relative">
                          Investors
                        </span>
                      </a>
                    </li>
                  </ul>
                </nav>
              </div>

              <div className="">
                <a
                  href="/plugAi"
                  className="group text-gray-300 hover:text-white text-xs transition-all duration-300 ease-out block"
                >
                  <span className="group-hover:translate-x-2 transition-transform duration-300 ease-out inline-block relative">
                    Plug AI
                  </span>
                </a>
                <a
                  href="/services"
                  className="group text-gray-300 hover:text-white text-xs transition-all duration-300 ease-out block"
                >
                  <span className="group-hover:translate-x-2 transition-transform duration-300 ease-out inline-block relative">
                    Services
                  </span>
                </a>
                <a
                  href="/careers"
                  className="group text-gray-300 hover:text-white text-xs transition-all duration-300 ease-out block"
                >
                  <span className="group-hover:translate-x-2 transition-transform duration-300 ease-out inline-block relative">
                    Careers
                  </span>
                </a>
                <a
                  href="/contact"
                  className="group text-gray-300 hover:text-white text-xs transition-all duration-300 ease-out block"
                >
                  <span className="group-hover:translate-x-2 transition-transform duration-300 ease-out inline-block relative">
                    Contact
                  </span>
                </a>
              </div>

              {/* Newsletter Section */}
              <div className="mt-auto pt-6 lg:pt-0">
                <h3 className="text-white text-xs lg:text-sm font-bold mb-6 uppercase tracking-wider">
                  SIGN UP FOR NEWSLETTER
                </h3>
                <div className="flex items-center space-x-3">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="flex-1 bg-transparent border-b border-gray-500 pb-2 text-white placeholder-gray-400 focus:outline-none focus:border-white transition-colors text-sm"
                    autoComplete="off"
                    data-form-type="other"
                    suppressHydrationWarning
                  />
                  <div className="flex items-center space-x-0">
                    <div className="w-2 h-2 mr-1 bg-white rounded-full flex items-center justify-center">
                      {/* <span className="sr-only">Sign up</span> */}
                    </div>
                    <span className="text-white text-sm cursor-pointer hover:text-gray-300 transition-colors">
                      Sign Up
                    </span>
                  </div>
                </div>
              </div>
            </div>
            

            {/* Main Content Area */}
            <div
              ref={mainContentRef}
              className="flex-1 p-16 lg:p-4  bg-black relative md:p-8 flex flex-col"
            >
              {/* Browser-like container with carousel */}
              <div className=" rounded-xl overflow-hidden relative flex-1 flex items-center justify-center min-h-[700px] lg:min-h-0">
                <h4
                  ref={headingRef}
                  className="absolute top-2 lg:top-1 left-1/2 transform -translate-x-1/2 text-lg w-full md:text-xl font-light text-white z-20 text-center px-4"
                >
                  {gifs[index].heading}
                </h4>

                {/* Centered GIF container with consistent height */}
                <div className="relative w-full h-full flex items-center mt-3 justify-center">
                  <img
                    ref={imageRef}
                    src={gifs[index].src}
                    alt="Animated Slide"
                    className="max-w-full max-h-full object-contain opacity-1 transition-all duration-500"
                    style={{ height: "auto", maxHeight: "70vh" }} // Your original style works well
                  />
                </div>
              </div>
            </div>

            {/* Right AI Assistant */}
            <div
              className="w-full hidden lg:w-80 flex-shrink-0  backdrop-blur-md border-t lg:border-l lg:border-t-0 border-gray-700/40 px-4 md:px-8 py-3 lg:flex flex-col cursor-pointer"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.location.href = "/try-hind-ai";
                }
              }}
            >
              <div className="text-center mb-8">
                <h3 className="text-xl lg:text-2xl font-bold mb-3 text-white">
                  AI Assistant
                </h3>
                <p className="text-gray-400 text-sm">
                  Type or talk to me in real-time
                </p>
              </div>

              {/* AI Avatar */}
              <div className="text-center mb-8">
                <img
                  src="/gif.gif"
                  alt="AI Assistant"
                  className="w-24 h-24 lg:w-32 lg:h-32 mx-auto mb-6 rounded-2xl object-cover shadow-lg"
                />
                <div className="bg-blue-600 text-white p-2 rounded-full inline-block shadow-lg">
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 space-y-3 mb-2">
                <div className="text-left">
                  <div className="text-gray-300 text-sm lg:text-base">
                    Hello 👋
                  </div>
                </div>
                <div className="text-right">
                  <div className="bg-blue-600 text-white p-2 rounded-2xl inline-block text-sm max-w-xs shadow-lg">
                    Hi, I need help
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-gray-300 text-sm lg:text-base">
                    Sure!
                  </div>
                </div>
              </div>

              {/* Input */}
              <div className="mb-6">
                <input
                  type="text"
                  placeholder="Type your text...."
                  className="w-full bg-gray-800/60 border border-gray-600 rounded-2xl px-4 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:bg-gray-800 transition-all"
                  autoComplete="off"
                  data-form-type="other"
                  suppressHydrationWarning
                />
              </div>

              {/* Language Selector */}
              <div className="flex items-center justify-center">
                <div className="flex items-center space-x-3 text-gray-400 text-sm bg-gray-800/40 rounded-full px-4 py-2">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>English</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Welcome;
