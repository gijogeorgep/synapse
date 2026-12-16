import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  PlayCircle,
  Star,
  CheckCircle,
  Lightbulb,
  Sparkles,
  Award,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import heroimg from "../assets/heroimg.png";
import sreeNandanaReview from "../assets/sree_nandana.jpeg";
import varadaReview from "../assets/varada.jpeg";
import ayshaReview from "../assets/aysha.jpeg";
import fidhaReview from "../assets/fidha.jpeg";
import ashinReview from "../assets/ashin.jpeg";
import AuthModal from "./Shared/AuthModal";
import useGsapReveal from "../hooks/useGsapReveal";
import { useAuth } from "../context/AuthContext";
import { scrollToHomeSection } from "../utils/scrollToHomeSection";

const featuredReviewers = [
  { name: "Sree Nandana", image: sreeNandanaReview },
  { name: "Varada", image: varadaReview },
  { name: "Aysha", image: ayshaReview },
  { name: "Fidha", image: fidhaReview },
  { name: "Ashin", image: ashinReview },
];

const Hero = () => {
  const scopeRef = useGsapReveal();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, loading } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("register");

  const dashboardPath =
    user?.role === "admin" || user?.role === "superadmin"
      ? "/admin/dashboard"
      : user?.role
        ? `/${user.role}/dashboard`
        : "/";

  const handlePrimaryAction = () => {
    if (user) {
      navigate(dashboardPath);
      return;
    }

    setAuthMode("register");
    setIsAuthModalOpen(true);
  };

  return (
    <>
      <section
        ref={scopeRef}
        className="hero-sky-bg relative -mt-20 md:-mt-24 w-full pt-[5.5rem] sm:pt-24 md:pt-[6.75rem] pb-4 md:pb-5 overflow-hidden"
      >
        {/* Ambient sky-blue glows */}
        <div className="pointer-events-none absolute top-[6%] left-[-8%] w-[52%] h-[55%] bg-[#95C6FA]/45 rounded-full filter blur-[90px] md:blur-[130px] animate-pulse duration-[3000ms]" />
        <div className="pointer-events-none absolute bottom-[8%] right-[-8%] w-[52%] h-[55%] bg-[#B9DAFD]/55 rounded-full filter blur-[90px] md:blur-[130px] animate-pulse duration-[4000ms]" />

        {/* Frosted White Glass Hero Card Container */}
        <div className="glass-panel relative w-[94%] sm:w-[96%] max-w-[1400px] mx-auto rounded-[1.75rem] sm:rounded-[2.5rem] pt-6 sm:pt-8 lg:pt-10 pb-0 px-5 sm:px-10 lg:px-14 xl:px-16 overflow-hidden lg:h-[calc(100vh-8rem)] lg:min-h-[520px] lg:max-h-[760px] flex flex-col">
          {/* Subtle top specular glass edge & fine dot matrix */}
          <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-white/95" />
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "radial-gradient(rgba(31, 90, 150, 0.07) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          {/* Subtle inner sky-blue glows */}
          <div className="pointer-events-none absolute -top-24 -right-16 w-[460px] h-[460px] rounded-full bg-[#B9DAFD]/55 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 w-[380px] h-[380px] rounded-full bg-[#DCEEFF]/75 blur-[95px]" />

          <div className="w-full flex flex-col lg:flex-row items-center lg:items-end justify-between gap-4 sm:gap-6 lg:gap-10 relative z-10 mt-auto">
            {/* Left Content Area */}
            <div
              data-gsap="reveal"
              data-y="28"
              className="w-full lg:w-[54%] flex flex-col items-center lg:items-start text-center lg:text-left space-y-3.5 lg:space-y-4 z-10 pb-2 sm:pb-6 lg:pb-10"
            >
              {/* Eyebrow Badge */}
              <div className="glass-subtle inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-[#CBE0F7] shadow-sm">
                <Sparkles size={12} className="text-[#1F5A96]" />
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#3D6898]">
                  Focused Academic Excellence
                </span>
              </div>

              <div className="space-y-2.5 w-full">
                <h1 className="text-[1.85rem] sm:text-4xl lg:text-[2.75rem] xl:text-[3.25rem] font-bold text-[#0B1F3A] leading-[1.15] lg:leading-[1.12] tracking-tight font-['Outfit']">
                  <span className="block mb-0.5 sm:mb-1">Synapse Edu Hub</span>
                  <span className="text-logo-gradient">
                    India's Most Focused Learning Ecosystem
                  </span>
                </h1>
                <p className="text-[13px] sm:text-base text-[#3B4E66] font-normal max-w-xl leading-relaxed mx-auto lg:mx-0">
                  Personalized mentorship, structured programs, and exam-ready mock assessments built to help students master{" "}
                  <span className="font-semibold text-[#0B1F3A]">NEET, JEE, and PSC</span> with confidence.
                </p>
              </div>

              {/* Program & Exam Quick Pills */}
              <div className="flex flex-wrap justify-center lg:justify-start gap-1.5 sm:gap-2">
                {["PRIME ONE", "CLUSTER", "DEEP ROOTS", "NEET • JEE • PSC"].map((tag) => (
                  <span
                    key={tag}
                    className="glass-subtle px-3 py-1 rounded-full border-[#DCE7F5] text-[10px] sm:text-[11px] font-bold tracking-wider text-[#1F5A96]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto pt-1">
                <button
                  type="button"
                  onClick={handlePrimaryAction}
                  disabled={loading}
                  className="btn-primary-blue group w-full sm:w-auto px-7 py-3.5 rounded-full font-bold text-sm sm:text-base flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {user ? "Go to Dashboard" : "Start Learning Now"}
                  <ArrowRight
                    size={18}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    scrollToHomeSection("programs", navigate, pathname)
                  }
                  className="glass-panel group w-full sm:w-auto px-7 py-3.5 text-[#0B1F3A] rounded-full font-bold text-sm sm:text-base hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <PlayCircle
                    size={20}
                    className="text-[#1F5A96] group-hover:scale-110 transition-transform"
                  />
                  Explore Courses
                </button>
              </div>

              {/* Social Proof */}
              <div className="pt-4 sm:pt-5 flex flex-col sm:flex-row items-center gap-3 sm:gap-5 border-t border-[#DCE7F5] w-full max-w-xl">
                <div className="flex -space-x-3">
                  {featuredReviewers.map((student) => (
                    <div
                      key={student.name}
                      className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-white bg-[#E1EEFD] overflow-hidden shadow-md"
                    >
                      <img
                        src={student.image}
                        alt={student.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                  <div className="min-w-[40px] sm:min-w-[44px] h-8 sm:h-10 px-2 sm:px-3 rounded-full border-2 border-white bg-[#EEF6FF] flex items-center justify-center text-[10px] sm:text-xs font-bold text-[#0B1F3A] shadow-sm">
                    4.9★
                  </div>
                </div>
                <div className="text-center sm:text-left">
                  <div className="flex justify-center sm:justify-start text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={12} fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-[10px] sm:text-xs text-[#3B4E66] font-medium mt-0.5">
                    Student & Teacher reviews from across India
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      scrollToHomeSection("reviews", navigate, pathname)
                    }
                    className="mt-1 inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-semibold text-[#1F5A96] hover:text-[#0B2A5B] transition-colors"
                  >
                    See testimonials
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Image Stage */}
            <div
              data-gsap="reveal"
              data-y="40"
              data-scale="0.97"
              data-delay="0.12"
              className="w-full lg:w-[46%] relative flex flex-col items-center lg:items-end mt-2 lg:mt-0 self-center lg:self-end"
            >
              {/* Mobile-only compact trust badges */}
              <div className="grid grid-cols-2 gap-2.5 w-full max-w-xs mb-4 sm:hidden">
                <div className="glass-subtle px-3 py-2 rounded-2xl border-[#DCE7F5] flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-gradient-to-br from-[#0D356E] via-[#1F5A96] to-[#3495E6] rounded-full flex items-center justify-center text-white shrink-0">
                    <CheckCircle size={14} />
                  </div>
                  <div className="text-left">
                    <p className="text-[9px] text-[#3D6898] font-bold uppercase tracking-wider">Pass Rate</p>
                    <p className="text-xs font-bold text-logo-gradient leading-tight">100%</p>
                  </div>
                </div>
                <div className="glass-subtle px-3 py-2 rounded-2xl border-[#DCE7F5] flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-gradient-to-br from-[#0D356E] via-[#1F5A96] to-[#3495E6] rounded-full flex items-center justify-center text-white shrink-0">
                    <Lightbulb size={14} />
                  </div>
                  <div className="text-left">
                    <p className="text-[9px] text-[#3D6898] font-bold uppercase tracking-wider">Mentors</p>
                    <p className="text-xs font-bold text-[#0B1F3A] leading-tight">Top Experts</p>
                  </div>
                </div>
              </div>

              <div className="relative w-full max-w-[15rem] sm:max-w-[21rem] md:max-w-[24rem] lg:max-w-[27rem] xl:max-w-[30rem] mx-auto lg:mx-0">
                {/* Concentric Glass Halo behind Portrait */}
                <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[84%] aspect-square rounded-full bg-gradient-to-b from-[#E1EEFD]/90 to-[#CBE2FF]/45 border border-white/80 shadow-[0_20px_60px_-15px_rgba(31,90,150,0.2)]" />
                <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[96%] aspect-square rounded-full border border-[#CBE0F7]/60" />

                <div className="relative z-10 p-0 flex items-end justify-center">
                  <img
                    src={heroimg}
                    alt="Synapse Edu Hub - India's Most Focused Learning Ecosystem"
                    className="w-full max-h-[280px] sm:max-h-[380px] lg:max-h-[calc(100vh-11rem)] xl:max-h-[540px] object-contain relative z-10 drop-shadow-2xl origin-bottom scale-[1.12] sm:scale-[1.15] translate-y-10 sm:translate-y-14 lg:translate-y-16 transition-transform duration-700"
                  />

                  {/* Floating Glass Card: Pass Rate */}
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                    className="glass-panel absolute top-10 left-[-15px] sm:left-[-26px] px-4 py-3 rounded-2xl hidden sm:flex items-center gap-3 hover:scale-105 transition-transform cursor-pointer z-20"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-[#0D356E] via-[#1F5A96] to-[#3495E6] rounded-full flex items-center justify-center text-white shadow-md">
                      <CheckCircle size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] text-[#3D6898] font-bold uppercase tracking-wider">
                        Pass Rate
                      </p>
                      <p className="text-base font-bold text-logo-gradient leading-tight">
                        100%
                      </p>
                    </div>
                  </motion.div>

                  {/* Floating Glass Card: Live & 1-on-1 */}
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
                    className="glass-panel absolute top-6 right-[-10px] sm:right-[-6px] px-3.5 py-2.5 rounded-2xl hidden md:flex items-center gap-2.5 hover:scale-105 transition-transform cursor-pointer z-20"
                  >
                    <div className="w-8 h-8 bg-[#E1EEFD] border border-[#CBE0F7] rounded-full flex items-center justify-center text-[#1F5A96]">
                      <Award size={15} />
                    </div>
                    <div>
                      <p className="text-[9px] text-[#3D6898] font-bold uppercase tracking-wider">
                        Mode
                      </p>
                      <p className="text-xs font-bold text-[#0B1F3A] leading-tight">
                        Live & 1-on-1
                      </p>
                    </div>
                  </motion.div>

                  {/* Floating Glass Card: Expertise */}
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3.9, repeat: Infinity, ease: "easeInOut", delay: 1.1 }}
                    className="glass-panel absolute bottom-10 lg:bottom-14 right-[-10px] sm:right-[-8px] px-4 py-3 rounded-2xl hidden sm:flex items-center gap-3 hover:scale-105 transition-transform cursor-pointer z-20"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-[#0D356E] via-[#1F5A96] to-[#3495E6] rounded-full flex items-center justify-center text-white shadow-md">
                      <Lightbulb size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] text-[#3D6898] font-bold uppercase tracking-wider">
                        Expertise
                      </p>
                      <p className="text-base font-bold text-[#0B1F3A] leading-tight">
                        Top Mentors
                      </p>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authMode}
      />
    </>
  );
};

export default Hero;
