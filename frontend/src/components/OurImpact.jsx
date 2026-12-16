import React, { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Users, TrendingUp, HeartHandshake, Calendar, IndianRupee } from "lucide-react";
import useGsapReveal from "../hooks/useGsapReveal";

gsap.registerPlugin(ScrollTrigger);

const impactStats = [
  {
    icon: Users,
    value: "42",
    target: 42,
    suffix: "",
    label: "Total Students Enrolled",
    subtext: "Unique students across online and offline programmes.",
  },
  {
    icon: TrendingUp,
    value: "4 Lakhs +",
    target: 4,
    suffix: " Lakhs +",
    label: "Total Revenue",
    subtext: "Across online and collaborative offline operations.",
  },
  {
    icon: HeartHandshake,
    value: "26000+",
    target: 26000,
    suffix: "+",
    showRupee: true,
    label: "Student Fee Support",
    subtext: "Fee concessions and financial assistance provided.",
  },
];

const OurImpact = () => {
  const scopeRef = useGsapReveal();

  useEffect(() => {
    if (!scopeRef.current) return;

    const ctx = gsap.context(() => {
      const counters = gsap.utils.toArray(".impact-counter");
      counters.forEach((el, index) => {
        const target = Number(el.dataset.target || 0);
        const suffix = el.dataset.suffix || "";
        const obj = { val: 0 };

        el.textContent = `0${suffix}`;

        gsap.to(obj, {
          val: target,
          duration: 1.8,
          delay: 0.15 + index * 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 75%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(obj.val)}${suffix}`;
          },
        });
      });
    }, scopeRef);

    return () => ctx.revert();
  }, [scopeRef]);

  return (
    <section
      ref={scopeRef}
      id="impact"
      className="relative w-full py-16 px-6 md:px-12 lg:px-20 bg-transparent font-['Plus_Jakarta_Sans',sans-serif] overflow-hidden scroll-mt-20 md:scroll-mt-24"
    >
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[260px] bg-[#CBE2FF]/45 rounded-full blur-[110px]" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <div data-gsap="reveal" data-y="24" className="text-center mb-10 space-y-3">
          <div className="glass-subtle inline-flex items-center gap-2 px-4 py-1.5 rounded-full border-[#CBE0F7] shadow-sm">
            <Calendar className="w-3.5 h-3.5 text-[#1F5A96]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#3D6898]">
              2025 - 2026 Academic Year
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0B1F3A] tracking-tight font-['Outfit']">
            Our <span className="text-logo-gradient">Impact</span>
          </h2>
        </div>

        {/* 3 Stat Containers in a Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {impactStats.map((stat, i) => (
            <div
              key={stat.label}
              data-gsap="reveal"
              data-y="28"
              data-delay={String(0.08 + i * 0.08)}
              className="glass-panel rounded-[2rem] p-7 sm:p-8 flex flex-col items-center text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_48px_-14px_rgba(15,55,110,0.16)]"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0D356E] via-[#1F5A96] to-[#3495E6] text-white flex items-center justify-center shadow-md mb-5">
                <stat.icon className="w-6 h-6" />
              </div>

              <div className="flex items-center justify-center gap-1">
                {stat.showRupee && (
                  <IndianRupee
                    className="w-7 h-7 sm:w-9 sm:h-9 text-[#1F5A96] shrink-0"
                    strokeWidth={2.5}
                  />
                )}
                <p
                  className="impact-counter text-logo-gradient text-4xl sm:text-5xl font-bold tracking-tight font-['Outfit'] leading-tight"
                  data-target={stat.target}
                  data-suffix={stat.suffix}
                >
                  {stat.value}
                </p>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-[#0B1F3A] mt-3">
                {stat.label}
              </h3>

              <p className="text-xs sm:text-sm text-[#475569] font-medium mt-1">
                {stat.subtext}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurImpact;
