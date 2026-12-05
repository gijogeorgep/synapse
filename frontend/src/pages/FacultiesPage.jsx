import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Atom,
  Calculator,
  Dna,
  FlaskConical,
  Globe2,
  GraduationCap,
  Languages,
  Sparkles,
  Users,
} from "lucide-react";
import FacultyCard from "../components/FacultyCard";
import SubjectVector from "../components/SubjectVector";
import { FACULTIES, SUBJECT_CATEGORIES } from "../data/facultiesData";

const SUBJECT_TAB_ICONS = {
  Mathematics: Calculator,
  Physics: Atom,
  Chemistry: FlaskConical,
  Biology: Dna,
  "Social Science": Globe2,
  Languages: Languages,
};

const FacultiesPage = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = { All: FACULTIES.length };
    SUBJECT_CATEGORIES.forEach((cat) => {
      counts[cat.id] = FACULTIES.filter((f) => f.category === cat.id).length;
    });
    return counts;
  }, []);

  const visibleSections = useMemo(() => {
    const categoriesToShow =
      selectedCategory === "All"
        ? SUBJECT_CATEGORIES
        : SUBJECT_CATEGORIES.filter((c) => c.id === selectedCategory);

    return categoriesToShow
      .map((cat) => ({
        ...cat,
        members: FACULTIES.filter((f) => f.category === cat.id),
      }))
      .filter((sec) => sec.members.length > 0);
  }, [selectedCategory]);

  return (
    <div className="min-h-screen bg-[#f8fafc] font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Hero Banner */}
      <section className="relative pt-28 pb-14 md:pt-36 md:pb-16 overflow-hidden bg-white border-b border-slate-100">
        <div className="pointer-events-none absolute -top-24 right-0 w-96 h-96 bg-cyan-400/15 rounded-full blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-24 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-700 hover:text-cyan-900 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-50 border border-cyan-100 text-cyan-700 text-[11px] font-extrabold uppercase tracking-widest mb-4">
                <GraduationCap className="w-4 h-4" />
                Subject-Wise Faculty Directory
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tighter font-['Outfit'] leading-[0.98]">
                Meet Our{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">
                  Expert Faculty
                </span>
              </h1>
              <p className="mt-4 text-slate-500 font-medium text-base md:text-lg max-w-2xl leading-relaxed">
                Explore our dedicated educators across Mathematics, Physics,
                Chemistry, Biology, Social Science, and Languages.
              </p>
            </div>

            <div className="inline-flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-100 self-start lg:self-auto">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0284c7] to-[#06b6d4] text-white flex items-center justify-center shadow-sm">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-black text-slate-900 leading-none font-['Outfit']">
                  {FACULTIES.length}+
                </p>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-1">
                  Subject Mentors
                </p>
              </div>
            </div>
          </div>

          {/* Subject Category Filter Tabs */}
          <div className="mt-10 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                selectedCategory === "All"
                  ? "bg-gradient-to-r from-[#0c4a6e] via-[#0284c7] to-[#06b6d4] text-white shadow-md shadow-cyan-500/20"
                  : "bg-slate-100 text-slate-600 hover:bg-cyan-50 hover:text-cyan-700"
              }`}
            >
              All Subjects
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] ${
                  selectedCategory === "All"
                    ? "bg-white/20 text-white"
                    : "bg-white text-slate-500"
                }`}
              >
                {categoryCounts.All}
              </span>
            </button>

            {SUBJECT_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              const TabIcon = SUBJECT_TAB_ICONS[cat.id];
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                    isActive
                      ? "bg-gradient-to-r from-[#0c4a6e] via-[#0284c7] to-[#06b6d4] text-white shadow-md shadow-cyan-500/20"
                      : "bg-slate-100 text-slate-600 hover:bg-cyan-50 hover:text-cyan-700"
                  }`}
                >
                  {TabIcon && <TabIcon className="w-3.5 h-3.5 shrink-0" />}
                  {cat.label}
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-white text-slate-500"
                    }`}
                  >
                    {categoryCounts[cat.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Subject-Wise Faculty Sections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-14 sm:space-y-16">
        {visibleSections.map((section) => (
          <div key={section.id}>
            {/* Subject Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-8 border-b border-slate-200/80">
              <div className="flex items-center gap-4">
                <SubjectVector
                  subject={section.id}
                  className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-sm"
                />
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-cyan-600 mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Subject Stream
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight font-['Outfit']">
                    {section.label}
                  </h2>
                  <p className="text-sm text-slate-500 font-medium mt-0.5">
                    {section.tagline}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-extrabold text-slate-700 self-start sm:self-auto shadow-xs">
                {section.members.length}{" "}
                {section.members.length === 1 ? "Faculty" : "Faculties"}
              </span>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 lg:gap-7">
              {section.members.map((faculty, index) => (
                <FacultyCard
                  key={faculty.id}
                  faculty={faculty}
                  index={index}
                  useReveal={false}
                />
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};

export default FacultiesPage;
