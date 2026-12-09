import { motion } from 'framer-motion';

const DecorativeArrow = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full text-[#0038FF] stroke-current overflow-visible" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10,20 C 30,20 40,50 60,60 C 75,70 80,40 90,80" />
    <path d="M75,80 L90,80 L85,60" />
  </svg>
);

export default function About() {
  return (
    <section id="about" className="bg-white text-black rounded-t-[2rem] sm:rounded-t-[2.5rem] md:rounded-t-[3.5rem] py-16 sm:py-24 md:py-36 px-4 sm:px-6 border-b-[6px] border-black relative overflow-hidden">

      {/* Decorative SVG Arrow in background */}
      <div className="absolute right-[5%] bottom-[5%] w-24 h-24 md:w-32 md:h-32 opacity-20 pointer-events-none z-0">
        <DecorativeArrow />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col"
        >
          {/* Label */}
          <span className="text-xs uppercase tracking-widest text-[#0038FF] font-black mb-4 block">
            // Who I Am
          </span>

          {/* Statement */}
          <h2
            className="text-[clamp(2.4rem,8vw,90px)] font-black leading-[0.85] tracking-tighter text-black uppercase mb-10 md:mb-16"
            style={{
              fontFamily: '"Arial Black", Impact, sans-serif',
              textShadow: '1px 1px 0 #CCFF00, 2px 2px 0 #CCFF00, 3px 3px 0 #CCFF00, 4px 4px 0 #CCFF00, 5px 5px 0 #CCFF00, 6px 6px 0 #CCFF00, 7px 7px 0 #CCFF00, 8px 8px 0 #CCFF00',
              filter: 'url(#liquid-text-filter)'
            }}
          >
            ABOUT ME
          </h2>

          {/* Polaroid & Info Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-center">

            {/* Left Column: Polaroid Card */}
            <div className="lg:col-span-4 flex justify-center z-10">
              <motion.div
                whileHover={{ rotate: 0, scale: 1.02 }}
                className="bg-white p-4 sm:p-5 border-[3px] border-black rounded-[1.75rem] sm:rounded-[2rem] shadow-[6px_6px_0px_#000] rotate-[-4deg] transition-all duration-300 w-full max-w-[240px] sm:max-w-[270px]"
              >
                <div className="bg-[#CCFF00] aspect-square rounded-2xl border-2 border-black overflow-hidden relative shadow-inner mb-4 flex items-center justify-center">
                  <img
                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=Jasper&backgroundColor=CCFF00"
                    alt="Developer Avatar"
                    className="w-full h-full object-cover scale-105"
                  />
                </div>
                <div className="text-center font-black text-xs uppercase tracking-wider text-black border-t-2 border-black/10 pt-3">
                  dev_selfie.png
                </div>
              </motion.div>
            </div>

            {/* Right Column: Bio details and Stats */}
            <div className="lg:col-span-8 flex flex-col text-left">
              <h3 className="text-xl md:text-2xl font-black leading-tight tracking-tight mb-6">
                I am a Frontend Developer dedicated to building{' '}
                <span className="bg-[#CCFF00] px-2 py-0.5 rounded-xl border-2 border-black inline-block rotate-[-1deg] font-black">
                  clean, responsive, and user-focused
                </span>{' '}
                interfaces with structural integrity and creative animations.
              </h3>

              <p className="text-xs md:text-sm font-bold text-black/70 leading-relaxed mb-6">
                I collaborate with design-driven teams to engineer web interfaces that feel fluid, solid, and performant. My design-to-development translation is pixel-perfect and backed by structural integrity. Based globally, shipping locally. Driven by quality, performance, and attention to detail.
              </p>

              {/* Neo-Brutalist Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">

                {/* Stat 1 */}
                <div className="p-5 bg-[#CCFF00] border-2 border-black rounded-2xl shadow-[4px_4px_0px_#000] flex flex-col justify-between">
                  <span className="text-xl font-black text-black">4+ YEARS</span>
                  <span className="text-[10px] uppercase tracking-wider font-black text-black/60 mt-1 block">Experience</span>
                </div>

                {/* Stat 2 */}
                <div className="p-5 bg-pink-300 border-2 border-black rounded-2xl shadow-[4px_4px_0px_#000] flex flex-col justify-between">
                  <span className="text-xl font-black text-black">30+ SHIPPED</span>
                  <span className="text-[10px] uppercase tracking-wider font-black text-black/60 mt-1 block">Web Applications</span>
                </div>

                {/* Stat 3 */}
                <div className="p-5 bg-orange-300 border-2 border-black rounded-2xl shadow-[4px_4px_0px_#000] flex flex-col justify-between">
                  <span className="text-xl font-black text-black">99% SPEED</span>
                  <span className="text-[10px] uppercase tracking-wider font-black text-black/60 mt-1 block">Lighthouse Score</span>
                </div>

              </div>

            </div>

          </div>

        </motion.div>
      </div>
    </section>
  );
}
