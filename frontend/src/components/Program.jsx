import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Zap,
  Users,
  BookOpen,
  Clock,
  BarChart3
} from "lucide-react";
import { getPrograms } from "../api/services";
import useGsapReveal from "../hooks/useGsapReveal";

const iconMap = {
  Zap,
  BarChart3,
  Users,
  BookOpen,
  Sparkles,
  Clock
};

const ProgramCard = ({ program }) => {
  const navigate = useNavigate();
  const features = Array.isArray(program.features) ? program.features : [];

  return (
    <div className="h-full">
      <div className="glass-panel rounded-[2rem] overflow-hidden hover:shadow-xl transition-all group h-full flex flex-col">
        {/* Image */}
        <div className="relative h-48">
          <img
            src={program.imageUrl || "https://placehold.co/400x200/e2e8f0/94a3b8?text=Program"}
            alt={program.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 left-6 text-white">
            {program.badge && (
              <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 backdrop-blur-md px-2 py-1 rounded-lg mb-2 inline-block">
                {program.badge}
              </span>
            )}
            <h3 className="text-xl font-bold">{program.title}</h3>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 flex flex-col">
          <p className="text-sm text-[#475569] line-clamp-2 mb-4">
            {program.description}
          </p>
          <div className="flex flex-wrap gap-2 mb-6">
            {features.slice(0, 3).map((f, i) => (
              <div key={i} className="glass-subtle flex items-center gap-1 px-2.5 py-1 rounded-full border-[#DCE7F5] text-[10px] font-bold text-[#3B4E66] uppercase">
                <CheckCircle2 className="w-3 h-3 text-[#1F5A96]" />
                {f}
              </div>
            ))}
            {features.length > 3 && (
              <div className="glass-subtle px-2.5 py-1 rounded-full border-[#DCE7F5] text-[10px] font-bold text-[#3B4E66]">
                +{features.length - 3} more
              </div>
            )}
          </div>

          {/* CTA */}
          <button
            onClick={() => navigate(`/programs/${program._id}`)}
            className="btn-primary-blue mt-auto w-full py-3 rounded-full font-black text-[11px] uppercase tracking-widest cursor-pointer"

          >
            <span className="flex items-center justify-center gap-2">
              Get Started <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};




const Program = () => {
  const scopeRef = useGsapReveal();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const updateVisibleCount = () => {
      if (window.innerWidth >= 1024) {
        setVisibleCount(3);
      } else if (window.innerWidth >= 640) {
        setVisibleCount(2);
      } else {
        setVisibleCount(1);
      }
    };
    updateVisibleCount();
    window.addEventListener("resize", updateVisibleCount);
    return () => window.removeEventListener("resize", updateVisibleCount);
  }, []);

  const maxIndex = Math.max(0, programs.length - visibleCount);

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [currentIndex, maxIndex]);

  const handleNext = useCallback(() => {
    if (maxIndex === 0) return;
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  const handlePrev = useCallback(() => {
    if (maxIndex === 0) return;
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  useEffect(() => {
    if (isPaused || maxIndex === 0) return;
    const timer = setInterval(handleNext, 4500);
    return () => clearInterval(timer);
  }, [isPaused, maxIndex, handleNext]);

  useEffect(() => {
    const fetchProgramsData = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getPrograms();
        setPrograms(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching programs:", error);
        setError(typeof error === "string" ? error : "Unable to load programs right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchProgramsData();
  }, [])

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Outfit:wght@800;900&display=swap');

        .programs-section {
          font-family: 'Plus Jakarta Sans', sans-serif;
          width: 100%;
          min-height: 100vh;
          background: transparent;
          padding: 40px 24px 140px;
          position: relative;
        }

        /* Ambient background enhancements */
        .ambient-orb {
          position: absolute;
          width: 800px;
          height: 800px;
          border-radius: 50%;
          filter: blur(120px);
          opacity: 0.45;
          pointer-events: none;
          z-index: 0;
        }

        .orb-1 { top: -200px; right: -200px; background: #CBE2FF; }
        .orb-2 { bottom: -200px; left: -200px; background: #D4EAFF; }

        .programs-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
          max-width: 1200px;
          margin: 0 auto;
          position: relative;
          z-index: 10;
        }

        .prog-card {
          transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          will-change: transform;
        }

        @media (max-width: 900px) {
          .programs-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .programs-section {
            padding: 40px 20px 100px;
          }
        }
        @media (max-width: 640px) {
          .programs-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <section ref={scopeRef} className="programs-section">
        <div className="ambient-orb orb-1" />
        <div className="ambient-orb orb-2" />

        <div className="text-center mb-10 relative z-10">
          <div data-gsap="reveal" data-y="20">
            <span className="glass-subtle inline-block px-4 py-1.5 mb-6 text-[10px] font-black tracking-[0.2em] text-[#3D6898] border-[#CBE0F7] rounded-full uppercase">
              Curated Opportunities
            </span>
          </div>
          <h1 data-gsap="reveal" data-y="30" data-delay="0.08" className="text-4xl md:text-6xl font-bold text-[#0B1F3A] mb-6 tracking-tight font-['Outfit']">
            Elevate Your <span className="text-logo-gradient">Learning Journey</span>
          </h1>
          <p data-gsap="reveal" data-y="26" data-delay="0.16" className="text-lg text-[#3B4E66] max-w-2xl mx-auto font-medium leading-relaxed">
            Explore academic programs tailored specifically for diverse educational goals, providing a clear path to excellence and personal growth.
          </p>
        </div>

        {loading ? (
          <div className="programs-grid relative z-10">
            {[1, 2, 3].map((item) => (
              <div key={item} className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden h-full flex flex-col animate-pulse">
                <div className="relative h-48 bg-slate-200" />
                <div className="p-6 flex-1 flex flex-col">
                  <div className="h-6 bg-slate-200 rounded w-1/2 mb-4" />
                  <div className="h-4 bg-slate-200 rounded w-full mb-2" />
                  <div className="h-4 bg-slate-200 rounded w-3/4 mb-6" />
                  <div className="flex gap-2 mb-6">
                    <div className="h-6 bg-slate-200 rounded-lg w-20" />
                    <div className="h-6 bg-slate-200 rounded-lg w-24" />
                  </div>
                  <div className="mt-auto w-full h-12 bg-slate-200 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="max-w-5xl mx-auto relative z-10">
            <div className="rounded-[2rem] border border-rose-200 bg-rose-50 px-6 py-8 text-center text-rose-600 shadow-sm">
              {error}
            </div>
          </div>
        ) : programs.length === 0 ? (
          <div className="max-w-5xl mx-auto relative z-10">
            <div className="rounded-[2rem] border border-slate-200 bg-white/80 px-6 py-8 text-center text-slate-500 shadow-sm">
              No published programs available yet.
            </div>
          </div>
        ) : (
          <div
            className="max-w-[1200px] mx-auto relative z-10"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Carousel Viewport */}
            <div className="overflow-hidden -mx-3 py-2">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{
                  transform: `translateX(-${currentIndex * (100 / visibleCount)}%)`,
                }}
              >
                {programs.map((program, index) => (
                  <div
                    key={program._id || index}
                    className="px-3 shrink-0"
                    style={{ width: `${100 / visibleCount}%` }}
                  >
                    <ProgramCard program={program} />
                  </div>
                ))}
              </div>
            </div>

            {/* Carousel Controls */}
            {maxIndex > 0 && (
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous programs"
                  className="glass-panel w-11 h-11 rounded-full flex items-center justify-center text-[#0B1F3A] hover:text-[#1F5A96] hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="glass-subtle px-4 py-2 rounded-full border-[#CBE0F7] flex items-center gap-2">
                  {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === currentIndex
                          ? "w-7 bg-gradient-to-r from-[#0D356E] via-[#1F5A96] to-[#3495E6]"
                          : "w-2 bg-[#CBE0F7] hover:bg-[#95C6FA]"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next programs"
                  className="glass-panel w-11 h-11 rounded-full flex items-center justify-center text-[#0B1F3A] hover:text-[#1F5A96] hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
};

export default Program;
