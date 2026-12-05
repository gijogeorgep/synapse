import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap } from "lucide-react";
import useGsapReveal from "../hooks/useGsapReveal";
import FacultyCard from "./FacultyCard";
import { FEATURED_FACULTIES } from "../data/facultiesData";

const KnowOurFaculty = () => {
  const scopeRef = useGsapReveal();

  return (
    <section
      ref={scopeRef}
      id="faculty"
      className="relative w-full py-16 md:py-24 px-4 sm:px-6 bg-[#f8fafc] font-['Plus_Jakarta_Sans',sans-serif] overflow-hidden scroll-mt-20 md:scroll-mt-24"
    >
      {/* Subtle Ambient Blobs matching Synapse Blue/Cyan Theme */}
      <div className="pointer-events-none absolute top-0 left-1/4 w-72 h-72 bg-cyan-400/10 rounded-full blur-[110px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-[120px]" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div
            data-gsap="reveal"
            data-y="18"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-100/60 border border-cyan-200 text-cyan-700 text-[10px] font-extrabold uppercase tracking-widest mb-5"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            Academic Mentors
          </div>

          <h2
            data-gsap="reveal"
            data-y="26"
            data-delay="0.06"
            className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tighter font-['Outfit'] leading-tight mb-4"
          >
            Know Our{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">
              Faculty
            </span>
          </h2>

          <p
            data-gsap="reveal"
            data-y="26"
            data-delay="0.12"
            className="text-slate-500 font-medium text-base md:text-lg leading-relaxed"
          >
            Learn from passionate subject specialists dedicated to making every
            concept clear, engaging, and exam-ready.
          </p>
        </div>

        {/* 3 Featured Faculty Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 lg:gap-8 max-w-5xl mx-auto mb-10 sm:mb-12">
          {FEATURED_FACULTIES.slice(0, 3).map((faculty, index) => (
            <FacultyCard key={faculty.id} faculty={faculty} index={index} />
          ))}
        </div>

        {/* Explore More CTA */}
        <div
          data-gsap="reveal"
          data-y="20"
          data-delay="0.2"
          className="text-center"
        >
          <Link
            to="/faculties"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl font-bold text-sm uppercase tracking-wider text-white bg-gradient-to-r from-[#0c4a6e] via-[#0284c7] to-[#06b6d4] shadow-[0_14px_30px_rgba(2,132,199,0.28)] hover:shadow-[0_18px_38px_rgba(2,132,199,0.4)] hover:-translate-y-1 transition-all duration-300"
          >
            Explore More
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default KnowOurFaculty;
