import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const experiences = [
  {
    role: 'Lead Frontend & Mobile Engineer',
    company: 'TechFlow Systems',
    period: '2024 - Present',
    details: 'Architected production SaaS web apps and offline-first mobile products including SlotFlow (SaaS booking & deposit checkout with .ics receipts), LedgerPulse (GST invoicing workspace with live A4 previews and cashflow charts), and VyaparSplit (React Native khata & expense-splitting app with UPI reminders and MMKV storage).',
    tech: ['React.js', 'React Native', 'Expo', 'NativeWind', 'Zustand', 'MMKV', 'Recharts']
  },
  {
    role: 'Senior React.js Engineer',
    company: 'DevScale Interactive',
    period: '2022 - 2024',
    details: 'Engineered interactive discovery platforms and high-converting B2B web experiences such as PropVault (real estate discovery with URL-synced filters, React Leaflet map pins, and EMI/ROI calculators) and ShipFast B2B (productized agency platform with ROI calculator, INR/USD switcher, and Framer Motion transitions).',
    tech: ['React.js', 'Vite', 'Tailwind CSS', 'React Router', 'React Leaflet', 'Framer Motion']
  },
  {
    role: 'Frontend Developer',
    company: 'WebPulse Studio',
    period: '2020 - 2022',
    details: 'Built multi-category D2C e-commerce storefronts and Firebase-backed web applications like CartCraft, featuring variant swatches, PIN delivery checks, and slide-over cart drawers, alongside printable reporting flows and responsive UI systems.',
    tech: ['React.js', 'Vite', 'Tailwind CSS', 'Firebase', 'React Router', 'react-to-print']
  },
];

export default function Experience() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section id="experience" className="bg-[#F8F9FA] text-black py-16 sm:py-24 px-4 sm:px-6 border-b-[6px] border-black">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col mb-10 md:mb-16">
          <span className="text-xs uppercase tracking-widest text-[#0038FF] font-black mb-4 block">
            // Professional Career
          </span>
          <h2 
            className="text-[clamp(2.15rem,7.8vw,90px)] font-black leading-[0.85] tracking-tighter text-black uppercase mb-6"
            style={{ 
              fontFamily: '"Arial Black", Impact, sans-serif',
              textShadow: '1px 1px 0 #CCFF00, 2px 2px 0 #CCFF00, 3px 3px 0 #CCFF00, 4px 4px 0 #CCFF00, 5px 5px 0 #CCFF00, 6px 6px 0 #CCFF00, 7px 7px 0 #CCFF00, 8px 8px 0 #CCFF00',
              filter: 'url(#liquid-text-filter)'
            }}
          >
            EXPERIENCE
          </h2>
          <p className="text-sm md:text-base font-bold text-black/70 max-w-xl leading-relaxed">
            Engineering scalable React.js web apps, SaaS dashboards, D2C storefronts, and offline-first React Native mobile apps with a focus on speed and clean UX.
          </p>
        </div>

        {/* Tabbed Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 md:gap-12 items-start mt-8 md:mt-12">
          
          {/* Left Column: Company Tabs */}
          <div className="md:col-span-4 flex flex-wrap md:flex-col gap-3 md:gap-4">
            {experiences.map((exp, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`px-4 py-3 md:px-6 md:py-4 text-xs md:text-sm font-black uppercase text-center md:text-left transition-all duration-200 border-[3px] border-black rounded-2xl md:rounded-[2rem] flex-1 min-w-[140px] md:flex-none md:w-full cursor-pointer ${
                    isActive 
                      ? 'bg-[#CCFF00] text-black shadow-[4px_4px_0px_#000] rotate-[-1deg] md:rotate-[-2deg] scale-[1.02]' 
                      : 'bg-white text-black shadow-[2px_2px_0px_#000] hover:bg-[#CCFF00]/30 hover:shadow-[4px_4px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px]'
                  }`}
                >
                  {exp.company}
                </button>
              );
            })}
          </div>

          {/* Right Column: Tab Panel Card */}
          <div className="md:col-span-8 w-full min-h-[280px] sm:min-h-[320px] md:min-h-[360px] flex">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="w-full p-6 sm:p-8 md:p-10 bg-white border-[3px] md:border-[4px] border-black rounded-[1.75rem] sm:rounded-[2rem] md:rounded-[2.5rem] shadow-[5px_5px_0px_#000000] md:shadow-[8px_8px_0px_#000000] relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <h3 className="text-xl md:text-2xl font-black text-black">
                      {experiences[activeIndex].role}
                    </h3>
                    <span className="px-4 py-1.5 text-[10px] font-black uppercase text-white bg-[#0038FF] border-2 border-black rounded-full w-fit flex-shrink-0">
                      {experiences[activeIndex].period}
                    </span>
                  </div>

                  <span className="text-[11px] font-black uppercase text-[#0038FF] tracking-wider block mb-6 border-l-4 border-[#CCFF00] pl-2">
                    {experiences[activeIndex].company}
                  </span>

                  <p className="text-xs md:text-sm font-bold text-black/70 leading-relaxed mb-8">
                    {experiences[activeIndex].details}
                  </p>
                </div>

                {/* Tech Badges */}
                <div className="flex flex-wrap gap-2 border-t-2 border-black/10 pt-6">
                  {experiences[activeIndex].tech.map((t) => (
                    <span
                      key={t}
                      className="px-3 py-1 text-[9px] font-black uppercase text-black bg-[#CCFF00] border-2 border-black rounded-full"
                    >
                      {t}
                    </span>
                  ))}
                </div>

              </motion.div>
            </AnimatePresence>
          </div>

        </div>

      </div>
    </section>
  );
}
