import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { projects } from '../data/projects';

export default function Projects({ onViewAll }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const rowVariants = {
    hidden: { y: 40, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const featuredProjects = projects.slice(0, 3);

  return (
    <section id="projects" className="bg-white text-black py-16 sm:py-24 px-4 sm:px-6 border-b-[6px] border-black">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex flex-col mb-10 md:mb-16">
          <span className="text-xs uppercase tracking-widest text-[#0038FF] font-black mb-4 block">
            // Creative Portfolios
          </span>
          <h2
            className="text-[clamp(2.2rem,8vw,90px)] font-black leading-[0.85] tracking-tighter text-black uppercase mb-4"
            style={{
              fontFamily: '"Arial Black", Impact, sans-serif',
              textShadow: '1px 1px 0 #CCFF00, 2px 2px 0 #CCFF00, 3px 3px 0 #CCFF00, 4px 4px 0 #CCFF00, 5px 5px 0 #CCFF00, 6px 6px 0 #CCFF00, 7px 7px 0 #CCFF00, 8px 8px 0 #CCFF00',
              filter: 'url(#liquid-text-filter)'
            }}
          >
            FEATURED PROJECTS
          </h2>
        </div>

        {/* Alternating Asymmetric Rows Container */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="flex flex-col gap-12 sm:gap-16 md:gap-24 mt-8 md:mt-12"
        >
          {featuredProjects.map((project, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <motion.div
                key={project.name}
                variants={rowVariants}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 md:gap-12 items-center pb-10 md:pb-12 border-b-2 border-black/10 last:border-b-0 last:pb-0"
              >

                {/* Image Column */}
                <div className={`lg:col-span-7 w-full ${!isEven ? 'lg:order-last' : ''}`}>
                  <div className="relative overflow-hidden aspect-[16/10] border-[3px] border-black rounded-[1.5rem] sm:rounded-[2rem] md:rounded-[2.5rem] shadow-[5px_5px_0px_#000] hover:shadow-[8px_8px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all duration-200 bg-[#F8F9FA]">
                    <img
                      src={project.image}
                      alt={project.name}
                      className="object-cover object-top w-full h-full hover:scale-[1.02] transition-transform duration-500 ease-out"
                    />
                  </div>
                </div>

                {/* Content Column */}
                <div className="lg:col-span-5 flex flex-col justify-center text-left">
                  {/* Project Index */}
                  <span className="text-xs font-black uppercase text-[#0038FF] tracking-widest">
                    {`0${idx + 1} / PROJECT`}
                  </span>

                  {/* Title */}
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-black leading-tight mt-2 mb-3 sm:mb-4">
                    {project.name}
                  </h3>

                  {/* Description */}
                  <p className="text-xs md:text-sm font-bold text-black/70 leading-relaxed mb-6">
                    {project.description}
                  </p>

                  {/* Tech Badges */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {project.tech.map((t) => (
                      <span
                        key={t}
                        className="px-3 py-1 text-[9px] font-black uppercase text-black bg-[#CCFF00] border-2 border-black rounded-full"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Links Row */}
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 border-t-2 border-black/10 pt-5">
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 text-[10px] font-black uppercase text-white bg-[#0038FF] border-2 border-black rounded-xl px-4 py-2.5 hover:bg-white hover:text-[#0038FF] transition-all shadow-[2px_2px_0px_#000] hover:shadow-[4px_4px_0px_#000]"
                    >
                      Demo <ExternalLink size={12} />
                    </a>
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 text-[10px] font-black uppercase text-black bg-[#F8F9FA] border-2 border-black rounded-xl px-4 py-2.5 hover:bg-[#CCFF00] transition-all shadow-[2px_2px_0px_#000] hover:shadow-[4px_4px_0px_#000]"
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
            );
          })}
        </motion.div>

        {/* View All Projects Button */}
        <div className="flex justify-center mt-12 sm:mt-16 md:mt-24">
          <button
            onClick={onViewAll}
            className="py-4 px-8 text-xs md:text-sm font-black uppercase text-black bg-[#CCFF00] hover:bg-black hover:text-white border-[3px] border-black rounded-2xl shadow-[4px_4px_0px_#000] hover:shadow-[2px_2px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-200 text-center cursor-pointer"
          >
            View All Projects
          </button>
        </div>

      </div>
    </section>
  );
}
