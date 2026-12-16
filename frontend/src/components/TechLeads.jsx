import React from "react";
import { Users, GraduationCap, Star, Zap, Facebook, Instagram, Phone, Send, Code2 } from "lucide-react";
import amith from "../assets/amith.jpeg";
import gijo from "../assets/gijo.jpeg";

const TechLeads = () => {
  const features = [
    {
      icon: Users,
      title: "Personalized Path",
      desc: "Learning tailored to your speed",
    },
    {
      icon: GraduationCap,
      title: "Expert Educators",
      desc: "Passionate regional faculties",
    },
    {
      icon: Star,
      title: "Excellence Driven",
      desc: "Focused on academic mastery",
    },
    {
      icon: Zap,
      title: "Modern Tools",
      desc: "Innovative learning methodologies",
    },
  ];

  const founderSocials = [
    { icon: Facebook, bg: "hover:bg-blue-600", link: "https://www.facebook.com/share/18RBjNLHAa/" },
    { icon: Instagram, bg: "hover:bg-pink-600", link: "https://www.instagram.com/amithgirish_?igsh=eW90NTJxeGJ6Mmto" },
    { icon: Phone, bg: "hover:bg-emerald-600", link: "tel:+916235723263" },
    { icon: Send, bg: "hover:bg-[#1F5A96]", link: "https://wa.me/916235723263?text=Hi%20Amith%2C%20I%27d%20like%20to%20connect%20regarding%20Synapse%20Edu%20Hub." },
  ];

  return (
    <section className="w-full py-16 px-6 bg-transparent font-['Plus_Jakarta_Sans',sans-serif]">
      <div className="w-full max-w-6xl mx-auto relative space-y-8">
      {/* Section Title */}
      <div className="text-center">
        <h3 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight font-['Outfit']">
          Meet Our <span className="text-logo-gradient">Leadership</span>
        </h3>
      </div>

      {/* Clean Portrait Cards without Face Overlap */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Card 1: Founder & CEO */}
        <div className="glass-panel group rounded-[2rem] p-3 flex flex-col h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_-14px_rgba(15,55,110,0.18)]">
          {/* Portrait Stage */}
          <div className="relative h-72 sm:h-80 rounded-[1.5rem] overflow-hidden bg-[#E1EEFD]">
            <img
              src={amith}
              alt="Amith Girish"
              className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B2A5B]/35 via-transparent to-transparent" />

            {/* Top-left Floating Role Pill */}
            <div className="absolute top-3.5 left-3.5 z-10">
              <span className="glass-panel inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.16em] text-[#0B1F3A]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1F5A96]" />
                01 · Founder & CEO
              </span>
            </div>
          </div>

          {/* Compact Bio Footer */}
          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
            <div>
              <h4 className="text-xl font-bold text-[#0B1F3A] tracking-tight font-['Outfit']">
                Amith Girish
              </h4>
              <p className="text-xs sm:text-[13px] text-[#3B4E66] italic font-medium leading-relaxed mt-1">
                "Empowering minds through innovative education solutions."
              </p>
            </div>
            <div className="flex items-center gap-2 pt-3 border-t border-[#DCE7F5]">
              {founderSocials.map((social, i) => (
                <a
                  key={i}
                  href={social.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`glass-subtle w-8 h-8 flex items-center justify-center rounded-full border-[#DCE7F5] text-[#3B4E66] transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:text-white ${social.bg}`}
                >
                  <social.icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Tech Lead */}
        <div className="glass-panel group rounded-[2rem] p-3 flex flex-col h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_-14px_rgba(15,55,110,0.18)]">
          {/* Portrait Stage */}
          <div className="relative h-72 sm:h-80 rounded-[1.5rem] overflow-hidden bg-[#E1EEFD]">
            <img
              src={gijo}
              alt="Gijo George"
              className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B2A5B]/35 via-transparent to-transparent" />

            {/* Top-left Floating Role Pill */}
            <div className="absolute top-3.5 left-3.5 z-10">
              <span className="glass-panel inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.16em] text-[#0B1F3A]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3BA1F2]" />
                02 · Tech Lead
              </span>
            </div>
          </div>

          {/* Compact Bio Footer */}
          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
            <div>
              <h4 className="text-xl font-bold text-[#0B1F3A] tracking-tight font-['Outfit']">
                Gijo George
              </h4>
              <p className="text-xs sm:text-[13px] text-[#3B4E66] font-medium leading-relaxed mt-1">
                Architecting Synapse's digital classrooms, live assessments, and student analytics ecosystem.
              </p>
            </div>
            <div className="pt-3 border-t border-[#DCE7F5]">
              <span className="glass-subtle inline-flex items-center gap-2 px-3 py-1 rounded-full border-[#CBE0F7] text-[11px] font-semibold text-[#1F5A96]">
                <Code2 className="w-3.5 h-3.5" />
                <span>Platform & EdTech Engineering</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Unified 4-Pillar Frosted Dock */}
      <div className="glass-panel rounded-[2rem] overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#DCE7F5]">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex items-center gap-3.5 p-5 transition-colors duration-300 hover:bg-white/45 group"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0D356E] via-[#1F5A96] to-[#3495E6] text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                <feature.icon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#0B1F3A] tracking-tight">
                  {feature.title}
                </h4>
                <p className="text-[11px] font-medium text-[#475569] leading-snug">
                  {feature.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>
    </section>
  );
};

export default TechLeads;
