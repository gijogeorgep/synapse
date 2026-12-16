import React from "react";
import { MapPin, Building2, ExternalLink, Users, BookOpenCheck, Globe } from "lucide-react";
import useGsapReveal from "../hooks/useGsapReveal";

const campusHighlights = [
    {
        icon: Users,
        title: "Direct In-Person Mentorship",
        desc: "Dedicated subject mentors on campus for daily doubt clearing and guided study.",
    },
    {
        icon: BookOpenCheck,
        title: "NEET • JEE • PSC & School Coaching",
        desc: "Structured offline classrooms integrated with Synapse's digital mock tests & analytics.",
    },
    {
        icon: MapPin,
        title: "Mavoor - Calicut Rd, Kerala 673661",
        desc: "Calm, distraction-free offline study centre of Synapse Edu Hub.",
    },
];

const Crescent = () => {
    const scopeRef = useGsapReveal();

    return (
        <section ref={scopeRef} className="w-full bg-transparent py-16 px-6 md:px-12 lg:px-20 font-['Plus_Jakarta_Sans',sans-serif]">
            <div className="max-w-6xl mx-auto">
                {/* Header Section */}
                <div data-gsap="reveal" data-y="24" className="text-center mb-10 space-y-4">
                    <div className="glass-subtle inline-flex items-center gap-2 px-4 py-1.5 border-[#CBE0F7] rounded-full shadow-sm">
                        <Building2 size={13} className="text-[#1F5A96]" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#3D6898]">
                            Official Offline Study Centre
                        </span>
                    </div>

                    {/* Transparent Crescent Logo (no background box) */}
                    <div className="flex justify-center pt-1">
                        <a
                            href="https://crescent.synapseeduhub.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block transition-transform duration-300 hover:scale-[1.03]"
                            title="Visit Crescent Study Centre"
                        >
                            <img
                                src="/crescent_logo_synapse.png"
                                alt="Crescent Study Centre powered by Synapse Edu Hub"
                                className="h-16 sm:h-20 md:h-24 w-auto object-contain drop-shadow-sm"
                            />
                        </a>
                    </div>

                    <h2 className="text-3xl md:text-5xl font-bold text-[#0B1F3A] tracking-tight font-['Outfit']">
                        Synapse <span className="text-logo-gradient">x</span> Crescent
                    </h2>
                    <p className="text-[#3B4E66] font-medium text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
                        <span className="text-[#0B1F3A] font-semibold">Crescent Study Centre, Mavoor</span> is the official offline study centre of Synapse Edu Hub—combining face-to-face classroom mentorship with Synapse's digital learning ecosystem.
                    </p>
                </div>

                {/* Unified Offline Study Centre Showcase */}
                <div
                    data-gsap="reveal"
                    data-y="30"
                    data-delay="0.08"
                    className="glass-panel rounded-[2.25rem] p-6 sm:p-8 lg:p-10"
                >
                    <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 lg:gap-10 items-center">
                        {/* Left: Campus Highlights & Actions */}
                        <div className="space-y-6">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#3D6898] mb-1.5">
                                    The Mavoor Campus
                                </p>
                                <h3 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight font-['Outfit']">
                                    Offline Excellence, Digital Edge
                                </h3>
                            </div>

                            <div className="space-y-3">
                                {campusHighlights.map((item) => (
                                    <div
                                        key={item.title}
                                        className="glass-subtle flex items-start gap-3.5 p-3.5 rounded-2xl border-[#DCE7F5]"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0D356E] via-[#1F5A96] to-[#3495E6] text-white flex items-center justify-center shrink-0 shadow-sm">
                                            <item.icon size={18} />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-[#0B1F3A] leading-snug">
                                                {item.title}
                                            </h4>
                                            <p className="text-xs text-[#475569] font-medium leading-relaxed mt-0.5">
                                                {item.desc}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                                <a
                                    href="https://crescent.synapseeduhub.com/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-primary-blue inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full font-bold text-xs uppercase tracking-[0.14em]"
                                >
                                    <Globe size={15} />
                                    <span>Visit Crescent Website</span>
                                    <ExternalLink size={13} />
                                </a>
                                <a
                                    href="https://maps.app.goo.gl/o1kBy2iguoK"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="glass-panel inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-bold text-xs uppercase tracking-[0.14em] text-[#0B1F3A] hover:-translate-y-0.5 transition-all"
                                >
                                    <MapPin size={15} className="text-[#1F5A96]" />
                                    <span>Get Directions</span>
                                </a>
                            </div>
                        </div>

                        {/* Right: Embedded Location Map */}
                        <div className="h-[300px] sm:h-[340px] lg:h-[370px] w-full rounded-[1.75rem] overflow-hidden border border-[#CBE0F7] shadow-inner">
                            <iframe
                                title="Synapse Mavoor Location"
                                src="https://www.google.com/maps/embed?pb=!1m23!1m12!1m3!1d148918.48916134008!2d75.86807791418465!3d11.24065434603382!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!4m8!3e6!4m0!4m5!1s0x3ba645c5d46c52df%3A0xfcce108cd88d162e!2s7X63%2B35J%2C%20Mavoor%20-%20Calicut%20Rd%2C%20Mavoor%2C%20Kerala%20673661!3m2!1d11.2603672!2d75.95287669999999!5e0!3m2!1sen!2sin!4v1758369376986!5m2!1sen!2sin"
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            ></iframe>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Crescent;
