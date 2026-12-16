
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  Mail,
  Phone,
  ArrowRight
} from "lucide-react";
import ylogo from "../assets/synapse_y_logo.png";
import { scrollToHomeSection } from "../utils/scrollToHomeSection";

const Footer = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const quickLinks = [
    { label: "Home", sectionId: "home" },
    { label: "Programs", sectionId: "programs" },
    { label: "About", sectionId: "about" },
    { label: "Contact", sectionId: "contact" },
    { label: "Blog", href: "/blogs" }
  ];

  const socials = [
    { icon: Facebook, href: "https://www.facebook.com/share/1KBy2iguoK/?mibextid=wwXIfr" },
    { icon: Instagram, href: "https://www.instagram.com/synapse_edu.hub?igsh=ZDNlZDc0MzIxNw==" },
    { icon: Linkedin, href: "https://www.linkedin.com/in/synapse-edu-hub-9b788b371?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app" },
    { icon: Youtube, href: "https://youtube.com/@synapseeduhub?si=8elDU9OfBgXTOAvC" }
  ];

  return (
    <footer className="featured-blue-card relative w-full overflow-hidden text-[#D4E6FA] py-14 mt-16 border-t border-white/20">
      {/* Subtle Ambient Blue Glows */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#3BA1F2]/25 blur-[90px]" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#95C6FA]/20 blur-[100px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row justify-between items-start gap-12 lg:gap-6 pb-12">
          {/* Brand & Slogan */}
          <div className="max-w-sm">
            <div className="flex items-center gap-3 mb-6 group cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="p-2 bg-white/15 backdrop-blur-md rounded-xl border border-white/25 group-hover:bg-white/25 transition-all duration-300 shadow-sm">
                <img className="w-8 h-8 object-contain" src={ylogo} alt="Synapse" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight text-white font-['Outfit']">
                  Synapse <span className="text-[#B8D8FA]">Connect</span>
                </h2>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B8D8FA]">
                  Focus. Learn. Excel.
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#D4E6FA] font-medium">
              India's most focused learning ecosystem. We empower students with elite mentorship for NEET, JEE, and academic excellence.
            </p>
          </div>

          {/* Navigation Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-12 lg:gap-24">
            <div>
              <h3 className="text-white text-[11px] font-bold uppercase tracking-[0.2em] mb-6">Platform</h3>
              <ul className="space-y-4">
                {quickLinks.map((item) => (
                  <li key={item.label}>
                    {item.sectionId ? (
                      <button
                        onClick={() => scrollToHomeSection(item.sectionId, navigate, location.pathname)}
                        className="text-[#D4E6FA] hover:text-white transition-colors text-[13px] font-semibold flex items-center gap-2 group"
                      >
                        {item.label}
                      </button>
                    ) : (
                      <a
                        href={item.href}
                        className="text-[#D4E6FA] hover:text-white transition-colors text-[13px] font-semibold flex items-center gap-2 group"
                      >
                        {item.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-white text-[11px] font-bold uppercase tracking-[0.2em] mb-6">Contact</h3>
              <ul className="space-y-4">
                <li>
                  <a href="mailto:synapseeduhub@gmail.com" className="text-[#D4E6FA] hover:text-white transition-colors text-[13px] font-semibold flex items-center gap-3">
                    <Mail size={14} className="text-[#B8D8FA]" />
                    <span>Email Us</span>
                  </a>
                </li>
                <li>
                  <a href="tel:+916235723263" className="text-[#D4E6FA] hover:text-white transition-colors text-[13px] font-semibold flex items-center gap-3">
                    <Phone size={14} className="text-[#B8D8FA]" />
                    <span>Call Us</span>
                  </a>
                </li>
                <li>
                  <a href="https://wa.me/918157930567?text=Hi%20Synapse%20Edu%20Hub!%20I%27d%20like%20to%20know%20more%20about%20your%20programs." target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white text-[#0B1F3A] px-4 py-1.5 text-xs font-bold shadow-sm hover:bg-[#EEF6FF] transition-all group">
                    <span>WhatsApp</span>
                    <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                  </a>
                </li>
              </ul>
            </div>

            <div className="hidden sm:block">
              <h3 className="text-white text-[11px] font-bold uppercase tracking-[0.2em] mb-6">Social</h3>
              <div className="flex gap-3">
                {socials.map((social, i) => (
                  <a
                    key={i}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-white hover:bg-white hover:text-[#0B1F3A] transition-all duration-300"
                  >
                    <social.icon size={16} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/20 flex flex-col sm:flex-row justify-between items-center gap-6">
          <p className="text-[#B8D8FA] text-[10px] font-bold uppercase tracking-widest">
            © {new Date().getFullYear()} Synapse Connect. All rights reserved.
          </p>
          
          <div className="flex items-center gap-8">
            <a href="/terms-conditions" className="text-[10px] font-bold uppercase tracking-widest text-[#B8D8FA] hover:text-white transition-colors">Terms</a>
            <a href="/privacy-policy" className="text-[10px] font-bold uppercase tracking-widest text-[#B8D8FA] hover:text-white transition-colors">Privacy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
