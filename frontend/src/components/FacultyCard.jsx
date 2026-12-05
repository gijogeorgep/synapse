import React from "react";
import { BookOpen } from "lucide-react";

/**
 * Creative faculty card tailored for background-removed PNG portraits.
 * Places the cutout over a signature Synapse blue-cyan gradient stage
 * with an integrated info plate displaying name and subject stream.
 */
const FacultyCard = ({ faculty, index = 0, useReveal = true }) => {
  const revealProps = useReveal
    ? {
      "data-gsap": "reveal",
      "data-y": "30",
      "data-delay": String((index % 6) * 0.06),
    }
    : {};

  return (
    <div {...revealProps} className="group h-full max-w-[360px] mx-auto w-full sm:max-w-none">
      <div className="relative h-full rounded-[1.75rem] sm:rounded-[2rem] bg-white border border-slate-100/90 shadow-[0_12px_35px_rgba(14,116,144,0.08)] hover:shadow-[0_24px_55px_rgba(14,116,144,0.18)] transition-all duration-500 hover:-translate-y-1.5 overflow-hidden flex flex-col">
        {/* Blue Gradient Stage for Background-Removed Portrait */}
        <div className="relative aspect-[4/4.5] sm:aspect-auto sm:h-80 w-full overflow-hidden bg-gradient-to-br from-[#0c4a6e] via-[#0284c7] to-[#06b6d4] flex items-end justify-center pt-2 px-0 sm:pt-3 sm:px-1">
          {/* Subtle Radial Light & Decorative Rings */}
          <div className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-cyan-300/25 blur-2xl group-hover:scale-125 transition-transform duration-700" />
          <div className="pointer-events-none absolute -bottom-10 -left-10 w-40 h-40 rounded-full bg-blue-900/35 blur-2xl" />
          <div className="pointer-events-none absolute inset-x-4 top-4 sm:inset-x-6 sm:top-6 bottom-0 rounded-t-[1.5rem] sm:rounded-t-[1.75rem] border border-white/15 bg-white/[0.04]" />

          {/* Subtle Dot Grid Texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.85) 1px, transparent 1px)",
              backgroundSize: "16px 16px",
            }}
          />

          {/* Top Floating Mode Badge */}
          {faculty.mode && (
            <span className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 px-2.5 sm:px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[10px] font-extrabold uppercase tracking-widest text-white shadow-sm">
              {faculty.mode}
            </span>
          )}

          {/* Cutout Faculty Portrait */}
          <div
            className="relative z-10 h-[97%] sm:h-[96%] w-full flex items-end justify-center origin-bottom"
            style={
              faculty.imageScale
                ? { transform: `scale(${faculty.imageScale})` }
                : undefined
            }
          >
            <img
              src={encodeURI(faculty.image)}
              alt={`${faculty.name} - ${faculty.subject} Faculty`}
              loading="lazy"
              className="h-full w-full object-contain object-bottom drop-shadow-[0_14px_24px_rgba(8,47,73,0.45)] transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            />
          </div>

          {/* Soft Bottom Fade into Card Info Plate */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0c4a6e]/40 to-transparent z-10" />
        </div>

        {/* Creative Info Plate */}
        <div className="relative px-4 py-4 sm:px-6 sm:py-5 bg-white flex-1 flex flex-col items-center text-center justify-center">
          <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight font-['Outfit'] leading-snug group-hover:text-cyan-700 transition-colors">
            {faculty.name}
          </h3>

          <div className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-100 text-cyan-700 text-xs font-extrabold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
            <span>{faculty.subject}</span>
          </div>

          {/* Bottom Accent Line */}
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-cyan-500 via-blue-600 to-sky-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
      </div>
    </div>
  );
};

export default FacultyCard;
