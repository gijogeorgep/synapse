import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Brain, FileText, Sparkles, Lock, CheckCircle2 } from "lucide-react";
import q_cloud_synapse from "../assets/q_cloud_synapse.png";
import q_cloud_synapse2 from "../assets/q_cloud_synapse_2.png";
import brainmap1 from "../assets/brainmap1.png";
import brainmap2 from "../assets/brainmap2.png";
import brainmap3 from "../assets/brainmap3.png";
import useGsapReveal from "../hooks/useGsapReveal";

const blueprintTabs = [
  {
    id: "papers",
    label: "Academic Papers",
    subTitle: "Structure & Strategy",
    icon: FileText,
    description:
      "Exam-patterned question papers designed to sharpen time management, accuracy, and board or entrance readiness.",
    highlights: [
      "PYQ-aligned question patterns",
      "Chapter-wise & full-syllabus mocks",
      "Balanced difficulty & marking clarity",
    ],
    images: [q_cloud_synapse, q_cloud_synapse2],
  },
  {
    id: "brain",
    label: "Brain Mapping",
    subTitle: "Cognitive Landscapes",
    icon: Brain,
    description:
      "Visual concept maps that connect formulas, definitions, and mechanisms into one-page memory blueprints for rapid revision.",
    highlights: [
      "One-glance chapter summaries",
      "High-yield concept & formula linking",
      "Faster pre-exam visual recall",
    ],
    images: [brainmap1, brainmap2, brainmap3],
  },
];

const QuestionPaperCard = () => {
  const sectionRef = useGsapReveal();
  const [activeTabId, setActiveTabId] = useState("papers");
  const [slideIndex, setSlideIndex] = useState(0);

  const activeTab = blueprintTabs.find((t) => t.id === activeTabId) || blueprintTabs[0];
  const images = activeTab.images;

  const handleTabChange = (tabId) => {
    setActiveTabId(tabId);
    setSlideIndex(0);
  };

  const next = () => setSlideIndex((prev) => (prev + 1) % images.length);
  const prev = () => setSlideIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div ref={sectionRef} className="w-full py-10 font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div data-gsap="reveal" data-y="28" className="space-y-3">
          <div className="glass-subtle inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border-[#CBE0F7]">
            <Sparkles className="w-3.5 h-3.5 text-[#1F5A96]" />
            <span className="text-[10px] font-bold text-[#3D6898] uppercase tracking-[.2em]">
              Q-Cloud Research Portal
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-[#0B1F3A] tracking-tight font-['Outfit']">
            Premium <span className="text-logo-gradient">Learning Blueprints</span>
          </h2>
        </div>
        <p data-gsap="reveal" data-y="24" data-delay="0.1" className="text-[#3B4E66] font-medium text-sm max-w-sm leading-relaxed">
          Proprietary question papers and brain-mapping insights designed to accelerate academic performance and cognitive clarity.
        </p>
      </div>

      {/* Unified Interactive Tabbed Showcase */}
      <div
        data-gsap="reveal"
        data-y="32"
        className="glass-panel rounded-[2.25rem] p-6 sm:p-8 lg:p-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-8 lg:gap-10 items-center">
          {/* Left Panel: Tabs, Copy & Controls */}
          <div className="flex flex-col space-y-6">
            {/* Segmented Tab Switcher */}
            <div className="glass-subtle inline-flex p-1.5 rounded-full border-[#CBE0F7] self-start gap-1">
              {blueprintTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = tab.id === activeTabId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs font-bold transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "btn-primary-blue shadow-md"
                        : "text-[#3B4E66] hover:text-[#0B1F3A]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Tab Details */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTabId}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="space-y-6"
              >
                <div className="space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#3D6898]">
                    {activeTab.subTitle}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight font-['Outfit']">
                    {activeTab.label}
                  </h3>
                  <p className="text-sm sm:text-base text-[#3B4E66] font-medium leading-relaxed">
                    {activeTab.description}
                  </p>
                </div>

                {/* Key Highlights */}
                <ul className="space-y-2.5">
                  {activeTab.highlights.map((point) => (
                    <li key={point} className="flex items-center gap-2.5 text-sm font-medium text-[#0B1F3A]">
                      <CheckCircle2 className="w-4 h-4 text-[#1F5A96] shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            {/* Slide Controls */}
            <div className="pt-2 flex items-center justify-between border-t border-[#DCE7F5]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous sample"
                  className="glass-panel w-10 h-10 rounded-full text-[#0B1F3A] hover:text-[#1F5A96] flex items-center justify-center hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next sample"
                  className="glass-panel w-10 h-10 rounded-full text-[#0B1F3A] hover:text-[#1F5A96] flex items-center justify-center hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
                <span className="text-xs font-bold tracking-wider text-[#3D6898] ml-1">
                  0{slideIndex + 1} / 0{images.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSlideIndex(i)}
                    aria-label={`View sample ${i + 1}`}
                    className={`h-2 transition-all duration-300 rounded-full cursor-pointer ${
                      i === slideIndex
                        ? "w-7 bg-gradient-to-r from-[#0D356E] via-[#1F5A96] to-[#3495E6]"
                        : "w-2 bg-[#CBE0F7] hover:bg-[#95C6FA]"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Preview Stage */}
          <div className="relative h-[320px] sm:h-[380px] lg:h-[420px] rounded-[1.75rem] bg-gradient-to-br from-[#EEF6FF] via-[#E1EEFD] to-[#D2E6FC] border border-[#CBE0F7] p-5 sm:p-6 flex items-center justify-center overflow-hidden">
            {/* Sample Badge */}
            <div className="absolute top-4 left-4 z-20">
              <div className="glass-panel flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[#0B1F3A]">
                <Lock size={11} className="text-[#1F5A96]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
                  Sample Copy
                </span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.img
                key={`${activeTabId}-${slideIndex}`}
                src={images[slideIndex]}
                alt={`${activeTab.label} Sample ${slideIndex + 1}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="max-h-full max-w-full w-auto object-contain rounded-xl drop-shadow-md select-none pointer-events-none"
              />
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Crisp Trust Pills */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        {[
          { label: "Verified Content", dot: "bg-emerald-500" },
          { label: "Expert Curated", dot: "bg-[#1F5A96]" },
          { label: "Exclusive Portal", dot: "bg-[#3BA1F2]" },
        ].map((item) => (
          <div
            key={item.label}
            className="glass-subtle inline-flex items-center gap-2.5 px-4 py-2 rounded-full border-[#DCE7F5]"
          >
            <div className={`w-2 h-2 rounded-full ${item.dot}`} />
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#3B4E66]">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuestionPaperCard;
