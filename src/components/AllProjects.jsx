import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, ArrowLeft } from 'lucide-react';
import { projects } from '../data/projects';
import logo from '../assets/logo.png';

const categories = ['All', 'React.js', 'React Native'];

export default function AllProjects({ onClose }) {
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredProjects = activeCategory === 'All'
    ? projects
    : projects.filter(p => p.category === activeCategory);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  };

  return (
    <div className="min-h-screen bg-[#0038FF] text-white font-sans selection:bg-[#CCFF00] selection:text-black relative overflow-x-hidden w-full pb-24">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none z-0"></div>

      {/* Header Navbar */}
      <header className="relative z-20 max-w-[1440px] mx-auto px-4 sm:px-6 py-4 sm:py-6 md:px-10 flex items-center justify-between gap-3">
        {/* Logo */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <img
            src={logo}
            alt="Portfolio Logo"
            className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-xl object-cover border-[1.5px] border-white shadow-sm shrink-0"
          />
          <div className="flex items-center gap-1">
            <div className="bg-white text-black font-black tracking-tight text-[11px] sm:text-xs md:text-sm px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-2xl rounded-bl-sm relative shadow-sm">
              PORT
              <div className="absolute -bottom-1.5 left-0 w-3 h-3 bg-white" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}></div>
            </div>
            <div className="bg-[#CCFF00] text-black font-black text-[11px] sm:text-xs md:text-sm px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border-[1.5px] border-white shadow-sm">
              FOLIO
            </div>
          </div>
        </div>

        {/* Back Button */}
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 rounded-full border-2 border-white text-white text-[11px] sm:text-xs md:text-sm font-black hover:bg-white hover:text-[#0038FF] transition-all cursor-pointer uppercase shadow-md shrink-0 whitespace-nowrap"
        >
          <ArrowLeft size={16} /> Go Back
        </button>
      </header>

      {/* Main content container */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 mt-8 sm:mt-12">

        {/* Title */}
        <div className="flex flex-col mb-8 sm:mb-12">
          <span className="text-xs uppercase tracking-widest text-[#CCFF00] font-black mb-4 block">
            // Full Repository
          </span>
          <h2
            className="text-[clamp(2.2rem,7vw,80px)] font-black leading-[0.85] tracking-tighter text-white uppercase mb-6"
            style={{
              fontFamily: '"Arial Black", Impact, sans-serif',
              textShadow: '1px 1px 0 #001A99, 2px 2px 0 #001A99, 3px 3px 0 #001A99, 4px 4px 0 #001A99, 5px 5px 0 #001A99, 6px 6px 0 #001A99, 7px 7px 0 #001A99, 8px 8px 0 #001A99',
              filter: 'url(#liquid-text-filter)'
            }}
          >
            PROJECT ARCHIVE
          </h2>
          <p className="text-sm md:text-base font-bold text-white/80 max-w-xl leading-relaxed">
            Browse through my complete archive of frontend projects, developer utilities, and web layouts. Use the filters below to explore specific technologies.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2.5 sm:gap-3 mt-6 sm:mt-8 mb-8 sm:mb-12">
          {categories.map((category) => {
            const isActive = category === activeCategory;
            return (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-black uppercase rounded-full border-2 border-black transition-all cursor-pointer shadow-[2px_2px_0px_#000] hover:shadow-[4px_4px_0px_#000] ${isActive
                  ? 'bg-[#CCFF00] text-black rotate-[-1deg] scale-[1.02]'
                  : 'bg-white text-black hover:bg-[#CCFF00]/40'
                  }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Grid Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
          >
            {filteredProjects.map((project) => (
              <motion.div
                key={project.name}
                variants={cardVariants}
                className="bg-white border-[3px] border-black rounded-[1.75rem] sm:rounded-[2rem] md:rounded-[2.5rem] p-5 sm:p-6 shadow-[5px_5px_0px_#000000] hover:shadow-[10px_10px_0px_#000000] hover:translate-x-[-3px] hover:translate-y-[-3px] transition-all duration-200 flex flex-col justify-between text-black min-h-0 md:min-h-[420px]"
              >
                {/* Image */}
                <div className="relative overflow-hidden aspect-video border-2 border-black rounded-2xl bg-[#F8F9FA] flex-shrink-0">
                  <img
                    src={project.image}
                    alt={project.name}
                    className="object-cover object-top w-full h-full"
                  />
                </div>

                {/* Info */}
                <div className="flex flex-col flex-grow text-left my-4">
                  <span className="px-2 py-0.5 text-[8px] font-black uppercase text-black bg-[#CCFF00] border-2 border-black rounded-full w-fit">
                    {project.category}
                  </span>

                  <h3 className="text-lg md:text-xl font-black text-black mt-2 mb-2">
                    {project.name}
                  </h3>

                  <p className="text-[11px] font-bold text-black/60 leading-relaxed mb-4">
                    {project.description}
                  </p>
                </div>

                {/* Tech and Links */}
                <div>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {project.tech.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 text-[8px] font-black uppercase text-black bg-[#F8F9FA] border border-black/20 rounded-md"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t-2 border-black/10 pt-4">
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 text-[9px] font-black uppercase text-white bg-[#0038FF] border-2 border-black rounded-xl px-3 py-2 hover:bg-white hover:text-[#0038FF] transition-all shadow-[2px_2px_0px_#000] hover:shadow-[4px_4px_0px_#000]"
                    >
                      Demo <ExternalLink size={10} />
                    </a>
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 text-[9px] font-black uppercase text-black bg-[#F8F9FA] border-2 border-black rounded-xl px-3 py-2 hover:bg-[#CCFF00] transition-all shadow-[2px_2px_0px_#000] hover:shadow-[4px_4px_0px_#000]"
                    >
                      GitHub{' '}
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                        <path d="M9 18c-4.51 2-5-2-7-2" />
                      </svg>
                    </a>
                  </div>
                </div>

              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

      </main>
    </div>
  );
}
