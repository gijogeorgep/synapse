import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import synapse_y_logo from "../assets/synapse_y_logo.png"; // background logo
import amith from "../assets/amith.jpeg";
import { Target, Lightbulb, Sparkles } from "lucide-react";
import useGsapReveal from "../hooks/useGsapReveal";

gsap.registerPlugin(ScrollTrigger);

const insightParagraphs = [
  "Synapse Edu Hub was never intended to be a 'normal' coaching center. While we are still growing and evolving, our mission is clear: to build a focused learning ecosystem that moves away from the noise of mass-crowded classrooms.",
  "We believe that because every student is unique, they must be treated differently. Our model isn’t about coaching a crowd; it’s about curating small, compact batches where personal attention isn't just a promise—it’s the foundation. By incorporating every possible amenity into our Focus Learning Model, we are creating a space dedicated to Nurturing Potential and helping every individual unleash their maximum strength. We are still building, still growing, and always Navigating the Future together.",
];

const About = () => {
  const scopeRef = useGsapReveal();
  const insightRef = useRef(null);

  useEffect(() => {
    if (!insightRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".insight-word",
        { opacity: 0.25 },
        {
          opacity: 1,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: insightRef.current,
            start: "top 75%",
            end: "bottom 55%",
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        ".insight-author",
        { opacity: 0.25, y: 8 },
        {
          opacity: 1,
          y: 0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: insightRef.current,
            start: "center 65%",
            end: "bottom 55%",
            scrub: 0.6,
          },
        }
      );
    }, insightRef);

    return () => ctx.revert();
  }, []);

  const missionVision = [
    {
      title: "Our Mission",
      desc: "To move beyond the limitations of mass education by building a focused learning ecosystem where every student receives individual attention, ensuring unique potential is nurtured and linguistic barriers are removed.",
      icon: Target,
    },
    {
      title: "Our Vision",
      desc: "To become India's leading personalized learning ecosystem, recognized for academic excellence, linguistic inclusivity, and innovative pedagogical approaches.",
      icon: Lightbulb,
    },
  ];

  return (
    <section
      ref={scopeRef}
      className="relative w-full px-6 pt-16 pb-10 bg-transparent font-['Plus_Jakarta_Sans',sans-serif] overflow-hidden"
    >
      {/* Blended Background Architecture */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <img
          src={synapse_y_logo}
          alt="Synapse Backdrop"
          className="absolute inset-0 m-auto w-full h-full max-w-[80%] max-h-[80%] opacity-[0.03] object-contain select-none pointer-events-none grayscale"
        />
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-[#CBE2FF]/45 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-[#D4EAFF]/45 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-6xl mx-auto relative z-10 space-y-12">
        {/* Section Header */}
        <div data-gsap="reveal" data-y="24" className="text-center max-w-2xl mx-auto space-y-3">
          <div className="glass-subtle inline-flex items-center gap-2 px-4 py-1.5 rounded-full border-[#CBE0F7]">
            <Sparkles className="w-3.5 h-3.5 text-[#1F5A96]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#3D6898]">
              About Synapse Edu Hub
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0B1F3A] tracking-tight font-['Outfit']">
            Empowering the <span className="text-logo-gradient">Next Generation</span>
          </h2>
        </div>

        {/* Row 1: Unified Founder Photo + Leadership Insight Card */}
        <div
          data-gsap="reveal"
          data-y="30"
          className="featured-blue-card relative rounded-[2.25rem] overflow-hidden shadow-[0_20px_50px_-14px_rgba(11,42,91,0.38)] text-white"
        >
          <img
            src={synapse_y_logo}
            alt=""
            className="pointer-events-none absolute -bottom-12 -right-12 w-60 h-60 object-contain opacity-[0.08] brightness-200 select-none"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch relative z-10">
            {/* Left: Founder Photo */}
            <div className="lg:col-span-5 relative min-h-[300px] sm:min-h-[360px]">
              <img
                src={amith}
                alt="Amith Girish - Founder & CEO"
                className="w-full h-full object-cover object-center"
              />
              {/* Light, subtle blend over photo */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B2A5B]/45 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#0B2A5B]/35" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B2A5B]/55 to-transparent" />
              <div className="absolute bottom-5 left-6 z-10">
                <h3 className="text-white text-xl sm:text-2xl font-bold tracking-tight font-['Outfit']">
                  Amith Girish
                </h3>
                <p className="text-[#B8D8FA] font-bold uppercase tracking-[0.18em] text-[10px] mt-0.5">
                  Founder & CEO, Synapse Edu Hub
                </p>
              </div>
            </div>

            {/* Right: Leadership Insight Statement */}
            <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
              <div className="inline-flex items-center gap-2.5">
                <span className="h-px w-8 bg-[#B8D8FA]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#B8D8FA]">
                  Leadership Insight
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-snug tracking-tight font-['Outfit'] text-white">
                "Beyond the crowd —
                <br />
                <span className="text-[#B8D8FA]">A New Era of Learning</span>"
              </h3>

              <div ref={insightRef} className="space-y-4 text-sm sm:text-[15px] text-[#D4E6FA] font-medium leading-relaxed max-w-2xl">
                {insightParagraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>
                    {paragraph.split(" ").map((word, wIdx) => (
                      <span key={`${pIdx}-${wIdx}`} className="insight-word inline-block mr-[0.28em]">
                        {word}
                      </span>
                    ))}
                  </p>
                ))}
                <p className="insight-author text-white font-bold tracking-tight pt-1">
                  — Amith Girish
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Our Mission & Our Vision (2 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {missionVision.map((item, i) => (
            <div
              key={item.title}
              data-gsap="reveal"
              data-y="28"
              data-delay={String(0.08 + i * 0.08)}
              className="glass-panel rounded-[2rem] p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_48px_-14px_rgba(15,55,110,0.16)]"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0D356E] via-[#1F5A96] to-[#3495E6] text-white flex items-center justify-center shrink-0 shadow-md">
                <item.icon className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-bold text-[#0B1F3A] tracking-tight font-['Outfit']">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-[15px] text-[#3B4E66] font-medium leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;
