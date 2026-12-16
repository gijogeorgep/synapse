import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import useGsapReveal from "../hooks/useGsapReveal";

const FAQItem = ({ question, answer, isOpen, onClick }) => {
  return (
    <div className={`group border-b border-[#DCE7F5] last:border-0 transition-all duration-300 ${isOpen ? 'bg-white/45' : 'hover:bg-white/25'}`}>
      <button
        onClick={onClick}
        className="w-full flex items-center justify-between py-6 px-4 md:px-8 text-left focus:outline-none"
      >
        <span className={`text-lg font-bold tracking-tight transition-colors duration-300 ${isOpen ? 'text-[#1F5A96]' : 'text-[#0B1F3A] group-hover:text-[#1F5A96]'}`}>
          {question}
        </span>
        <div className={`flex-shrink-0 ml-4 transition-transform duration-500 rounded-full p-2 ${isOpen ? 'rotate-180 bg-[#E1EEFD] text-[#1F5A96]' : 'bg-white/60 text-[#3D6898] group-hover:bg-[#EEF6FF] group-hover:text-[#1F5A96]'}`}>
          <ChevronDown size={20} />
        </div>
      </button>
      <div
        className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? "max-h-[500px] opacity-100 mb-6" : "max-h-0 opacity-0"
          }`}
      >
        <div className="px-4 md:px-8 pb-4">
          <p className="text-[#475569] leading-relaxed font-medium">
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
};

const FAQ = () => {
  const scopeRef = useGsapReveal();
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      question: "What are the main programs at Synapse Connect?",
      answer: "Our core programs include PRIME ONE (Personalized 1-on-1 Tuition), CLUSTER (Batch Intensive sessions), and DEEP ROOTS (Comprehensive Bridge Course), designed for India's most focused learning ecosystem."
    },
    {
      question: "Do you provide mock tests for NEET, JEE, and PSC?",
      answer: "Yes! We specialize in providing expertly-designed mock tests and assessments for NEET, JEE, and PSC to help students test their knowledge and improve their speed."
    },
    {
      question: "Are the classes conducted online or offline?",
      answer: "We offer maximum flexibility with both interactive online classes and offline sessions at the Synapse Mavoor Hub, tailored to suit your competitive exam preparation needs."
    },
    {
      question: "Can I get a demo session before joining?",
      answer: "Absolutely! We believe in transparency and offer demo sessions for our major programs so you can experience our teaching methodology before enrolling."
    },
    {
      question: "How can I enroll in a course?",
      answer: "Enrolling is easy! You can fill out the contact form below, or call our support team at +91 81579 30567 to get started on your success journey."
    }
  ];

  return (
    <div ref={scopeRef} className="w-full py-24 bg-transparent font-['Plus_Jakarta_Sans',sans-serif]">
      <div className="max-w-4xl mx-auto px-6">
        <div data-gsap="reveal" data-y="28" className="text-center mb-16 space-y-4">
          <div className="glass-subtle inline-flex items-center gap-2 px-4 py-1.5 rounded-full border-[#CBE0F7]">
            <HelpCircle className="w-3.5 h-3.5 text-[#1F5A96]" />
            <span className="text-[10px] font-black text-[#3D6898] uppercase tracking-[0.2em]">Got Questions?</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-[#0B1F3A] tracking-tight font-['Outfit']">
            Frequently Asked <span className="text-logo-gradient">Questions</span>
          </h2>
          <p className="text-[#3B4E66] font-medium max-w-xl mx-auto">
            Everything you need to know about our programs, methodology, and how we help you achieve academic excellence.
          </p>
        </div>

        <div data-gsap="reveal" data-y="34" data-delay="0.1" className="glass-panel rounded-[2.5rem] overflow-hidden">
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === index}
              onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
            />
          ))}
        </div>

        <div data-gsap="reveal" data-y="28" data-delay="0.18" className="featured-blue-card mt-12 p-8 rounded-[2rem] text-white text-center shadow-[0_18px_40px_-14px_rgba(11,42,91,0.38)]">
          <p className="font-bold text-lg text-white mb-2">Still have more questions?</p>
          <p className="text-[#D4E6FA] text-sm mb-6">Our academic counselors are ready to help you navigate your journey.</p>
          <a
            href="#contact"
            className="inline-flex items-center px-8 py-3.5 bg-white text-[#0B1F3A] rounded-full font-black text-xs uppercase tracking-widest hover:bg-[#EEF6FF] hover:-translate-y-0.5 transition-all shadow-md"
          >
            Reach Out Now
          </a>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
