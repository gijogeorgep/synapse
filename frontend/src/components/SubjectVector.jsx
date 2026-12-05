import React from "react";

/**
 * Custom subject-themed vector illustrations in Synapse's blue-cyan palette
 * for the subject category headings on the Faculties page.
 */
const SubjectVector = ({ subject, className = "w-14 h-14" }) => {
  switch (subject) {
    case "Mathematics":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="16" fill="url(#mathBg)" />
          <path
            d="M22 20L14 44H30L22 20Z"
            stroke="#0284c7"
            strokeWidth="2.4"
            strokeLinejoin="round"
            fill="#e0f2fe"
          />
          <circle cx="43" cy="23" r="6.5" stroke="#0c4a6e" strokeWidth="2.4" fill="#bae6fd" />
          <path
            d="M36 41H48M42 35V47"
            stroke="#0284c7"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M17 38H27"
            stroke="#0ea5e9"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="mathBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e0f2fe" />
              <stop offset="1" stopColor="#cffafe" />
            </linearGradient>
          </defs>
        </svg>
      );

    case "Physics":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="16" fill="url(#physBg)" />
          <ellipse
            cx="32"
            cy="32"
            rx="19"
            ry="7.5"
            transform="rotate(30 32 32)"
            stroke="#0284c7"
            strokeWidth="2.3"
          />
          <ellipse
            cx="32"
            cy="32"
            rx="19"
            ry="7.5"
            transform="rotate(-30 32 32)"
            stroke="#06b6d4"
            strokeWidth="2.3"
          />
          <ellipse
            cx="32"
            cy="32"
            rx="19"
            ry="7.5"
            transform="rotate(90 32 32)"
            stroke="#0c4a6e"
            strokeWidth="2"
            strokeOpacity="0.65"
          />
          <circle cx="32" cy="32" r="4.5" fill="#0284c7" />
          <circle cx="46" cy="21" r="2.2" fill="#06b6d4" />
          <circle cx="19" cy="43" r="2.2" fill="#0c4a6e" />
          <defs>
            <linearGradient id="physBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e0f2fe" />
              <stop offset="1" stopColor="#cffafe" />
            </linearGradient>
          </defs>
        </svg>
      );

    case "Chemistry":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="16" fill="url(#chemBg)" />
          <path
            d="M26 16H38M28 16V25L18.5 42.5C17.4 44.5 18.8 47 21.1 47H42.9C45.2 47 46.6 44.5 45.5 42.5L36 25V16"
            stroke="#0c4a6e"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M21.5 37H42.5L45.1 42.3C46 44.1 44.7 46 42.7 46H21.3C19.3 46 18 44.1 18.9 42.3L21.5 37Z"
            fill="url(#chemLiquid)"
          />
          <circle cx="29" cy="41" r="1.8" fill="#ffffff" />
          <circle cx="36" cy="42.5" r="1.3" fill="#ffffff" />
          <circle cx="33" cy="33" r="1.6" fill="#06b6d4" />
          <defs>
            <linearGradient id="chemBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e0f2fe" />
              <stop offset="1" stopColor="#cffafe" />
            </linearGradient>
            <linearGradient id="chemLiquid" x1="20" y1="37" x2="44" y2="46" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0284c7" />
              <stop offset="1" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
        </svg>
      );

    case "Biology":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="16" fill="url(#bioBg)" />
          <path
            d="M23 15C23 23 41 25 41 32C41 39 23 41 23 49"
            stroke="#0284c7"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M41 15C41 23 23 25 23 32C23 39 41 41 41 49"
            stroke="#06b6d4"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path d="M25 20H39M26 26H38M26 38H38M25 44H39" stroke="#0c4a6e" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.65" />
          <circle cx="32" cy="32" r="2.2" fill="#0c4a6e" />
          <defs>
            <linearGradient id="bioBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e0f2fe" />
              <stop offset="1" stopColor="#cffafe" />
            </linearGradient>
          </defs>
        </svg>
      );

    case "Social Science":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="16" fill="url(#socBg)" />
          <circle cx="32" cy="32" r="15" stroke="#0284c7" strokeWidth="2.4" fill="#e0f2fe" />
          <ellipse cx="32" cy="32" rx="7" ry="15" stroke="#0c4a6e" strokeWidth="2" />
          <path d="M17.5 27H46.5M17.5 37H46.5" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" />
          <path d="M32 17V47" stroke="#0284c7" strokeWidth="1.8" />
          <defs>
            <linearGradient id="socBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e0f2fe" />
              <stop offset="1" stopColor="#cffafe" />
            </linearGradient>
          </defs>
        </svg>
      );

    case "Languages":
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="16" fill="url(#langBg)" />
          <rect x="15" y="17" width="22" height="17" rx="5" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.2" />
          <path d="M21 28L26 20L31 28M22.5 25.5H29.5" stroke="#0c4a6e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="27" y="29" width="22" height="17" rx="5" fill="#ffffff" stroke="#06b6d4" strokeWidth="2.2" />
          <path d="M33 36H43M38 33V36C38 39 36 41.5 33.5 42.5M37.5 38.5L42.5 42.5" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <defs>
            <linearGradient id="langBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e0f2fe" />
              <stop offset="1" stopColor="#cffafe" />
            </linearGradient>
          </defs>
        </svg>
      );
  }
};

export default SubjectVector;
