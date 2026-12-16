import React from "react";
import tutorsImg from "../assets/tutors_img.png";
import synapsespeaksyou from "../assets/synapse_speaks_you_title.png";
import { Languages } from "lucide-react";
import useGsapReveal from "../hooks/useGsapReveal";

const TutorsMultilanguage = () => {
  const scopeRef = useGsapReveal();
  const languages = ["Malayalam", "Tamil", "Hindi", "English", "Telugu"];

  return (
    <section
      ref={scopeRef}
      className="relative py-16 md:py-20 px-6 overflow-hidden bg-transparent"
    >
      {/* Subtle Ambient Glows */}
      <div className="pointer-events-none absolute top-1/4 left-[-10%] w-[40%] h-[40%] bg-[#CBE2FF]/45 rounded-full blur-[100px]" />
      <div className="pointer-events-none absolute bottom-1/4 right-[-10%] w-[40%] h-[40%] bg-[#D4EAFF]/45 rounded-full blur-[100px]" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="glass-panel rounded-[2.5rem] p-8 sm:p-10 lg:p-14 pb-0 sm:pb-0 lg:pb-0 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-8 lg:gap-10 items-center">
            {/* Left Column: Copy & Language Pills */}
            <div className="text-center lg:text-left pb-2 lg:pb-14">
              <div
                data-gsap="reveal"
                data-y="18"
                className="glass-subtle inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-[#CBE0F7] text-[#3D6898] text-[10px] font-bold uppercase tracking-widest mb-5 leading-none"
              >
                <Languages size={14} className="text-[#1F5A96]" />
                Pinnacle of Personalized Learning
              </div>

              <h2
                data-gsap="reveal"
                data-y="24"
                data-delay="0.06"
                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0B1F3A] mb-5 tracking-tight font-['Outfit'] leading-[1.12]"
              >
                <span className="block">
                  Elite{" "}
                  <span className="text-logo-gradient">Multilanguage</span>
                </span>
                <span className="block">Class System</span>
              </h2>

              <p
                data-gsap="reveal"
                data-y="24"
                data-delay="0.12"
                className="text-[#3B4E66] font-medium text-base md:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed mb-7 font-['Plus_Jakarta_Sans']"
              >
                Deep understanding happens when you learn in the language of your heart. We connect students with expert tutors in{" "}
                <span className="text-[#0B1F3A] font-bold">
                  Malayalam, Hindi, Tamil, Telugu, and English
                </span>{" "}
                across all syllabi—so language is never a barrier to excellence.
              </p>

              <div className="flex flex-wrap justify-center lg:justify-start gap-2.5">
                {languages.map((lang, index) => (
                  <div
                    key={lang}
                    data-gsap="reveal"
                    data-y="14"
                    data-delay={String(0.16 + index * 0.04)}
                    className="glass-subtle px-5 py-2 rounded-full border-[#CBE0F7] text-[#0B1F3A] font-bold text-xs hover:border-[#1F5A96] transition-all duration-300 cursor-default hover:scale-105 flex items-center gap-2 group shadow-sm"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-[#1F5A96] group-hover:bg-[#3BA1F2] transition-colors" />
                    {lang}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Tutors Showcase */}
            <div
              data-gsap="reveal"
              data-y="32"
              data-scale="0.97"
              data-delay="0.14"
              className="relative flex flex-col items-center justify-end self-end pt-4 lg:pt-6"
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#CBE2FF]/60 to-[#D4EAFF]/60 blur-[70px] rounded-full scale-90" />
              <img
                src={synapsespeaksyou}
                alt="Synapse Speaks You"
                className="w-full max-w-[220px] sm:max-w-[260px] lg:max-w-[280px] h-auto object-contain relative z-20 mb-2 drop-shadow-sm"
              />
              <img
                src={tutorsImg}
                alt="Expert Multilanguage Tutors"
                className="w-full max-w-lg lg:max-w-none lg:scale-110 origin-bottom h-auto object-contain relative z-10 drop-shadow-xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TutorsMultilanguage;
