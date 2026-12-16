import React, { useState } from "react";
import { Play, Sparkles, Youtube, X, CheckCircle2, ExternalLink } from "lucide-react";
import english from "../assets/english_shorts.png";
import hindi from "../assets/hindi_shorts.png";
import tamil from "../assets/tamil_shorts.png";
import QuestionPaperCard from "./QuestionPaperCard";
import useGsapReveal from "../hooks/useGsapReveal";

const VideoCard = () => {
  const sectionRef = useGsapReveal();
  const [activeShortId, setActiveShortId] = useState(null);
  const [inlinePlayingId, setInlinePlayingId] = useState(null);

  const shortsData = [
    {
      id: "JXyYq5SR4Gw",
      title: "Hindi Edition",
      desc: "Comprehensive insights in Hindi for our diverse student base.",
      lang: "Hindi",
      thumbnail: hindi,
    },
    {
      id: "8aMqLAY3iIQ",
      title: "Tamil Edition",
      desc: "Master key concepts with our dedicated Tamil-medium guidance.",
      lang: "Tamil",
      thumbnail: tamil,
    },
    {
      id: "iRRp7D4f_II",
      title: "English Edition",
      desc: "A quick glimpse into the Synapse Hub ecosystem.",
      lang: "English",
      thumbnail: english,
    },
  ];

  return (
    <div ref={sectionRef} className="bg-transparent relative font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Subtle Ambient Background */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-5%] right-[-5%] w-[40%] h-[40%] bg-[#CBE2FF]/45 blur-[100px] rounded-full" />
        <div className="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] bg-[#D4EAFF]/45 blur-[100px] rounded-full" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "radial-gradient(#1F5A96 1px, transparent 1px)",
            backgroundSize: "30px 30px",
          }}
        />
      </div>

      <div className="relative z-10 py-14 px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div data-gsap="reveal" data-y="28" className="text-center mb-10 space-y-3">
            <div className="glass-subtle inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border-[#CBE0F7] shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#1F5A96]" />
              <span className="text-[10px] font-bold text-[#3D6898] uppercase tracking-widest">
                Digital Learning Hub
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-[#0B1F3A] tracking-tight leading-tight font-['Outfit']">
              Immersive <span className="text-logo-gradient">Intelligence</span>
            </h1>
            <p className="text-[#3B4E66] font-medium text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              Explore our mission and educational methodology through high-fidelity visual narratives across multiple languages.
            </p>
          </div>

          <div className="space-y-12">
            {/* Top Featured Bento Card: Video + Core Mission */}
            <div data-gsap="reveal" data-y="32" data-delay="0.08" className="w-full">
              <div className="glass-panel rounded-[2.25rem] p-4 sm:p-5 lg:p-6">
                <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-6 lg:gap-8 items-center">
                  {/* Left: Main 16:9 Video */}
                  <div className="relative overflow-hidden rounded-[1.5rem] bg-slate-900 aspect-video shadow-lg">
                    <iframe
                      src="https://www.youtube.com/embed/F5IdNFtkCgI"
                      title="Synapse Mission"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      className="w-full h-full"
                    />
                    <div className="pointer-events-none absolute top-4 left-4">
                      <div className="bg-black/45 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 text-white text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        Premier Feature
                      </div>
                    </div>
                  </div>

                  {/* Right: Mission Details */}
                  <div className="flex flex-col space-y-4 px-2 lg:pr-2">
                    <div className="flex items-center gap-2.5 text-[#1F5A96]">
                      <div className="w-7 h-[2px] bg-[#1F5A96] rounded-full" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#3D6898]">
                        Core Mission
                      </span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight font-['Outfit']">
                      Transformative Education
                    </h3>

                    <p className="text-[#3B4E66] font-medium text-sm leading-relaxed">
                      Discover how we are reshaping the future of learning through deep technical insight and student-centric design.
                    </p>

                    <div className="space-y-2 pt-1">
                      {["Concept-First Pedagogy", "Multilingual Clarity", "Exam-Ready Structure"].map((item) => (
                        <div key={item} className="flex items-center gap-2 text-xs font-semibold text-[#0B1F3A]">
                          <CheckCircle2 className="w-4 h-4 text-[#1F5A96] shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2">
                      <a
                        href="https://www.youtube.com/watch?v=F5IdNFtkCgI"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary-blue inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider"
                      >
                        <Youtube className="w-4 h-4" />
                        <span>Watch on YouTube</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Compact Language Ecosystem - Shorts Grid */}
            <div className="space-y-6">
              <div data-gsap="reveal" data-y="20" data-delay="0.14" className="flex items-center gap-4">
                <h3 className="text-xl sm:text-2xl font-bold text-[#0B1F3A] tracking-tight font-['Outfit']">
                  Language Ecosystem
                </h3>
                <div className="h-px bg-[#DCE7F5] flex-1" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {shortsData.map((short, i) => (
                  <div
                    key={short.id}
                    data-gsap="reveal"
                    data-y="28"
                    data-delay={String(0.18 + i * 0.06)}
                    className="glass-panel group relative rounded-[2rem] p-3 flex flex-col cursor-pointer hover:shadow-[0_24px_50px_-14px_rgba(15,55,110,0.16)] transition-all duration-500 hover:-translate-y-1.5"
                  >
                    <div className="relative h-[320px] sm:h-[340px] overflow-hidden rounded-[1.5rem] bg-slate-900 shadow-inner">
                      {inlinePlayingId === short.id ? (
                        <div className="w-full h-full bg-black relative">
                          <iframe
                            src={`https://www.youtube.com/embed/${short.id}?autoplay=1`}
                            title={short.title}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            className="w-full h-full"
                          />
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setInlinePlayingId(null);
                            }}
                            className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/60 backdrop-blur-md text-white flex items-center justify-center hover:bg-red-500 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <img
                            src={short.thumbnail}
                            alt={short.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/15" />

                          {/* Logo-Blue Language Badge */}
                          <div className="absolute top-4 left-4">
                            <div className="bg-gradient-to-r from-[#0D356E] via-[#1F5A96] to-[#3495E6] text-white px-3.5 py-1 rounded-full text-[10px] font-bold tracking-widest shadow-md uppercase">
                              {short.lang}
                            </div>
                          </div>

                          {/* Play Interface */}
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                            <button
                              onClick={() => setInlinePlayingId(short.id)}
                              aria-label={`Play ${short.title}`}
                              className="w-14 h-14 rounded-full bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center scale-95 group-hover:scale-105 transition-all duration-300 shadow-xl hover:bg-white/25"
                            >
                              <div className="w-10 h-10 rounded-full bg-white text-[#0B1F3A] flex items-center justify-center pl-0.5 shadow-lg">
                                <Play className="w-4 h-4 fill-[#0B1F3A]" />
                              </div>
                            </button>

                            <button
                              onClick={() => setActiveShortId(short.id)}
                              className="opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 bg-black/45 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border border-white/20 hover:bg-white hover:text-[#0B1F3A]"
                            >
                              Launch Fullscreen
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="p-4 text-center">
                      <h4 className="text-lg font-bold text-[#0B1F3A] tracking-tight font-['Outfit'] mb-1">
                        {short.title}
                      </h4>
                      <p className="text-[#475569] text-xs font-medium leading-relaxed">
                        {short.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div data-gsap="reveal" data-y="32" data-delay="0.24" className="mt-16">
            <QuestionPaperCard />
          </div>
        </div>
      </div>

      {/* Shorts Modal Overlay */}
      {activeShortId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="relative w-full max-w-[400px] animate-in slide-in-from-bottom-10 duration-500">
            <button
              onClick={() => setActiveShortId(null)}
              className="absolute -top-14 right-0 w-10 h-10 rounded-full bg-white/10 text-white border border-white/20 flex items-center justify-center hover:bg-white hover:text-slate-900 transition-all duration-300"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="bg-black rounded-[2rem] overflow-hidden shadow-2xl border border-white/10 ring-1 ring-white/10">
              <iframe
                src={`https://www.youtube.com/embed/${activeShortId}`}
                title="Synapse Insight"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="w-full aspect-[9/16]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoCard;
