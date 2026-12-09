import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import logo from '../assets/logo.png';

// --- Custom SVG Components for Hand-Drawn Accents ---

const ArrowGreenLeft = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full text-[#CCFF00] stroke-current overflow-visible" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10,90 C 10,40 40,20 60,50 C 70,65 80,75 95,70" />
    <path d="M80,55 L95,70 L85,85" />
  </svg>
);

const ArrowGreenRight = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full text-[#CCFF00] stroke-current overflow-visible" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M90,10 C 80,60 60,80 40,60 C 20,40 40,20 60,30 C 80,40 70,70 50,80" />
    <path d="M65,75 L50,80 L55,65" />
  </svg>
);

const ArrowBlack1 = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full text-black stroke-current overflow-visible" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20,80 Q 40,20 80,40" />
    <path d="M60,20 L80,40 L50,60" />
  </svg>
);

const ArrowBlack2 = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full text-black stroke-current overflow-visible" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20,80 Q 40,20 80,40" />
    <path d="M60,20 L80,40 L50,60" />
  </svg>
);

const CircularBadge = () => (
  <div className="relative w-24 h-24 sm:w-28 sm:h-28 md:w-36 md:h-36 bg-[#CCFF00] rounded-full flex items-center justify-center shadow-xl rotate-12 hover:scale-105 transition-transform cursor-pointer border-[3px] border-black/5">
    <div className="absolute inset-1 animate-[spin_10s_linear_infinite]">
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <path id="circlePath" d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" fill="none" />
        <text className="text-[10px] font-black tracking-[0.16em] uppercase" fill="black">
          <textPath href="#circlePath" startOffset="0%">
            CRAFTING INTERFACES • PERFORMANCE FIRST •
          </textPath>
        </text>
      </svg>
    </div>
    <div className="absolute inset-0 flex items-center justify-center">
      <svg viewBox="0 0 100 100" className="w-8 h-8 sm:w-10 sm:h-10 text-black stroke-current overflow-visible" fill="none" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20,80 Q 40,50 30,30 T 80,20" />
        <path d="M60,10 L80,20 L70,40" />
      </svg>
    </div>
  </div>
);

const ShutterText = ({ text, className, style, sliceColorTopBottom, sliceColorMiddle }) => {
  const characters = text.split("");
  return (
    <h1 className="flex flex-nowrap select-none m-0 p-0" style={{ pointerEvents: 'none', filter: 'url(#liquid-text-filter)' }}>
      {characters.map((char, i) => (
        <div
          key={i}
          className="relative overflow-hidden group pr-4 pb-4 mr-[-1rem] mb-[-1rem]"
          style={{ pointerEvents: 'auto' }}
        >
          {/* Main Character */}
          <motion.span
            initial={{ opacity: 0, filter: "blur(10px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ delay: i * 0.04 + 0.3, duration: 0.8 }}
            className={`inline-block ${className}`}
            style={{ ...style, paddingRight: '16px', paddingBottom: '16px' }}
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>

          {/* Top Slice Layer */}
          <motion.span
            initial={{ x: "-100%", opacity: 0 }}
            animate={{ x: "100%", opacity: [0, 1, 0] }}
            transition={{
              duration: 0.7,
              delay: i * 0.04,
              ease: "easeInOut",
            }}
            className={`absolute inset-0 z-10 pointer-events-none ${className} ${sliceColorTopBottom}`}
            style={{
              ...style,
              paddingRight: '16px',
              paddingBottom: '16px',
              clipPath: "polygon(0 0, 100% 0, 100% 35%, 0 35%)",
            }}
          >
            {char}
          </motion.span>

          {/* Middle Slice Layer */}
          <motion.span
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: "-100%", opacity: [0, 1, 0] }}
            transition={{
              duration: 0.7,
              delay: i * 0.04 + 0.1,
              ease: "easeInOut",
            }}
            className={`absolute inset-0 z-10 pointer-events-none ${className} ${sliceColorMiddle}`}
            style={{
              ...style,
              paddingRight: '16px',
              paddingBottom: '16px',
              clipPath: "polygon(0 35%, 100% 35%, 100% 65%, 0 65%)",
            }}
          >
            {char}
          </motion.span>

          {/* Bottom Slice Layer */}
          <motion.span
            initial={{ x: "-100%", opacity: 0 }}
            animate={{ x: "100%", opacity: [0, 1, 0] }}
            transition={{
              duration: 0.7,
              delay: i * 0.04 + 0.2,
              ease: "easeInOut",
            }}
            className={`absolute inset-0 z-10 pointer-events-none ${className} ${sliceColorTopBottom}`}
            style={{
              ...style,
              paddingRight: '16px',
              paddingBottom: '16px',
              clipPath: "polygon(0 65%, 100% 65%, 100% 100%, 0 100%)",
            }}
          >
            {char}
          </motion.span>
        </div>
      ))}
    </h1>
  );
};

export function LiquidEffectAnimation() {
  const canvasRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    let active = true;
    let app = null;

    import('https://cdn.jsdelivr.net/npm/threejs-components@0.0.22/build/backgrounds/liquid1.min.js')
      .then((module) => {
        if (!active) return;
        const LiquidBackground = module.default;
        const canvas = canvasRef.current;
        if (canvas) {
          app = LiquidBackground(canvas);
          app.loadImage('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1MTIiIGhlaWdodD0iNTEyIiB2aWV3Qm94PSIwIDAgNTEyIDUxMiI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjMDAxQTk5Ii8+PHN0b3Agb2Zmc2V0PSI1MCUiIHN0b3AtY29sb3I9IiMwMDM4RkYiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiMwMEMyRkYiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iNTEyIiBoZWlnaHQ9IjUxMiIgZmlsbD0idXJsKCNnKSIvPjwvc3ZnPg==');
          app.liquidPlane.material.metalness = 0.75;
          app.liquidPlane.material.roughness = 0.25;
          app.liquidPlane.uniforms.displacementScale.value = 5;
          app.setRain(false);

          // Fade in the canvas after a short delay so the WebGL context is initialized and texture is compiled
          setTimeout(() => {
            if (active) setIsLoaded(true);
          }, 150);
        }
      })
      .catch((err) => {
        console.error("Failed to load liquid background module", err);
      });

    return () => {
      active = false;
      if (app && app.dispose) {
        app.dispose();
      }
    };
  }, []);

  return (
    <div className="absolute inset-0 m-0 w-full h-full touch-none overflow-hidden z-0 pointer-events-none">
      <canvas
        ref={canvasRef}
        id="liquid-canvas"
        className={`absolute inset-0 w-full h-full transition-opacity duration-[1000ms] ${isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
      />
    </div>
  );
}

export default function Hero() {
  const [isScrolledOut, setIsScrolledOut] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY >= window.innerHeight) {
        setIsScrolledOut(true);
      } else {
        setIsScrolledOut(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section id="home" className="fixed top-0 left-0 w-full h-screen bg-[#0038FF] flex flex-col overflow-hidden z-0 pt-16 md:pt-20">

      {/* Liquid Background Animation */}
      <LiquidEffectAnimation />

      {/* Hero Content */}
      <div
        className="flex-1 relative z-10 pt-8 pb-12 sm:pt-14 sm:pb-20 md:pt-20 md:pb-36 px-3 sm:px-4 flex flex-col items-center justify-center w-full max-w-[1440px] mx-auto"
        style={isScrolledOut ? { display: 'none' } : {}}
      >

        {/* Massive Typography & Elements Container */}
        <div className="relative w-full max-w-5xl mx-auto flex flex-col items-center justify-center text-center z-10 my-auto md:mt-4 md:mb-16">

          {/* Text Stack */}
          <div className="w-full flex flex-col items-center relative z-10 space-y-1.5 sm:space-y-2 md:space-y-4">

            {/* FRONTEND */}
            <div className="w-full flex justify-start pl-[2%] md:pl-[2%] relative z-30">
              <ShutterText
                text="<FRONTEND/>"
                className="text-[clamp(1.25rem,6.5vw,85px)] md:text-[clamp(1.85rem,8vw,115px)] font-black leading-[0.85] tracking-tighter text-[#CCFF00] uppercase whitespace-nowrap"
                style={{
                  fontFamily: '"Arial Black", Impact, sans-serif',
                  textShadow: '1px 1px 0 #001A99, 2px 2px 0 #001A99, 3px 3px 0 #001A99, 4px 4px 0 #001A99, 5px 5px 0 #001A99, 6px 6px 0 #001A99, 7px 7px 0 #001A99, 8px 8px 0 #001A99, 9px 9px 0 #001A99, 10px 10px 0 #001A99, 11px 11px 0 #001A99, 12px 12px 0 #001A99, 13px 13px 0 #001A99, 14px 14px 0 #001A99'
                }}
                sliceColorTopBottom="text-white"
                sliceColorMiddle="text-[#CCFF00]"
              />
            </div>

            {/* DEVELOPER */}
            <div className="w-full flex justify-center relative z-20">
              <ShutterText
                text="DEVELOPER"
                className="text-[clamp(1.7rem,8.5vw,100px)] md:text-[clamp(2.2rem,10.5vw,160px)] font-black leading-[0.85] tracking-tighter text-white uppercase whitespace-nowrap"
                style={{
                  fontFamily: '"Arial Black", Impact, sans-serif',
                  textShadow: '1px 1px 0 #001A99, 2px 2px 0 #001A99, 3px 3px 0 #001A99, 4px 4px 0 #001A99, 5px 5px 0 #001A99, 6px 6px 0 #001A99, 7px 7px 0 #001A99, 8px 8px 0 #001A99, 9px 9px 0 #001A99, 10px 10px 0 #001A99, 11px 11px 0 #001A99, 12px 12px 0 #001A99, 13px 13px 0 #001A99, 14px 14px 0 #001A99'
                }}
                sliceColorTopBottom="text-[#CCFF00]"
                sliceColorMiddle="text-white"
              />
            </div>

            {/* ARCHITECT */}
            <div className="w-full flex justify-start pl-[6%] sm:pl-[12%] md:pl-[24%] relative z-10">
              <ShutterText
                text="Web & App"
                className="text-[clamp(1.25rem,7vw,100px)] md:text-[clamp(1.85rem,8vw,115px)] font-black leading-[0.85] tracking-tighter text-white uppercase whitespace-nowrap"
                style={{
                  fontFamily: '"Arial Black", Impact, sans-serif',
                  textShadow: '1px 1px 0 #001A99, 2px 2px 0 #001A99, 3px 3px 0 #001A99, 4px 4px 0 #001A99, 5px 5px 0 #001A99, 6px 6px 0 #001A99, 7px 7px 0 #001A99, 8px 8px 0 #001A99, 9px 9px 0 #001A99, 10px 10px 0 #001A99, 11px 11px 0 #001A99, 12px 12px 0 #001A99, 13px 13px 0 #001A99, 14px 14px 0 #001A99'
                }}
                sliceColorTopBottom="text-[#CCFF00]"
                sliceColorMiddle="text-white"
              />
            </div>

          </div>
        </div>

        {/* Absolute Overlays (Cards, Arrows, Badge) - Positioned relative to 1440px wrapper */}
        <div
          className="absolute inset-0 w-full h-full pointer-events-none z-20"
          style={{ filter: 'url(#liquid-text-filter)' }}
        >

          {/* Floating Glass Card 1 (Bottom Left) */}
          <motion.div
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-[6%] sm:bottom-[12%] md:bottom-[16%] left-[3%] md:left-[3%] z-30 pointer-events-auto"
          >
            <div className="w-28 sm:w-32 md:w-44 aspect-[3/3.5] bg-white/20 backdrop-blur-md border border-white/40 rounded-[1.5rem] md:rounded-[2rem] p-2.5 sm:p-3.5 md:p-4 flex flex-col items-center justify-center rotate-[-12deg] shadow-2xl hover:rotate-0 transition-transform duration-500">
              <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 bg-[#CCFF00] rounded-full flex items-center justify-center mb-2 sm:mb-3 shadow-inner border-[3px] border-white/50 overflow-hidden">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Jasper&backgroundColor=CCFF00" alt="Avatar" className="w-full h-full object-cover" />
              </div>
              <div className="text-center mt-0.5 sm:mt-1">
                <p className="font-bold text-[9px] sm:text-[10px] md:text-xs text-white">react_developer.tsx</p>
                <p className="text-[7px] sm:text-[8px] md:text-[10px] text-white/80 mt-0.5 font-bold">useState() &amp; useEffect()</p>
              </div>
            </div>
          </motion.div>

          {/* Circular Badge */}
          <div className="absolute top-[4%] sm:top-[6%] left-[3%] md:left-[4%] z-40 pointer-events-auto">
            <img
              src={logo}
              alt="MD Kaif Logo"
              className="w-25 h-25 sm:w-20 sm:h-20 md:w-30 md:h-30 lg:h-35 lg:w-35 rounded-full object-cover border-[1.5px] border-white shadow-sm shrink-0"
            />
          </div>

          {/* Floating Glass Card 2 (Top Right) */}
          <motion.div
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute top-[6%] sm:top-[12%] md:top-[16%] right-[3%] md:right-[2%] z-30 pointer-events-auto"
          >
            <div className="w-28 sm:w-32 md:w-44 aspect-[3/3.5] bg-white/20 backdrop-blur-md border border-white/40 rounded-[1.5rem] md:rounded-[2rem] p-2.5 sm:p-3.5 md:p-4 flex flex-col items-center justify-center rotate-[12deg] shadow-2xl hover:rotate-0 transition-transform duration-500">
              <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 bg-[#2C3E50] rounded-full flex items-center justify-center mb-2 sm:mb-3 shadow-inner border-[3px] border-white/50 overflow-hidden">
                <img src="https://api.dicebear.com/7.x/pixel-art/svg?seed=John" alt="Avatar" className="w-full h-full object-cover scale-150" />
              </div>
              <div className="text-center mt-0.5 sm:mt-1">
                <p className="font-bold text-[9px] sm:text-[10px] md:text-xs text-white">framer-motion</p>
                <p className="text-[7px] sm:text-[8px] md:text-[10px] text-white/80 mt-0.5 font-bold">&lt;motion.div /&gt;</p>
              </div>
            </div>
          </motion.div>

          {/* Decorative Arrow Left */}
          <div className="hidden sm:block absolute bottom-[10%] left-[2%] md:left-[18%] w-16 h-16 md:w-28 md:h-28 z-20">
            <ArrowGreenLeft />
          </div>

          {/* Decorative Arrow Right */}
          <div className="hidden sm:block absolute top-[3%] right-[2%] md:right-[12%] w-16 h-16 md:w-28 md:h-28 z-20">
            <ArrowGreenRight />
          </div>

          {/* Circular Badge */}
          <div className="absolute bottom-[4%] sm:bottom-[6%] right-[3%] md:right-[5%] z-40 pointer-events-auto">
            <CircularBadge />
          </div>

        </div>
      </div>

    </section>
  );
}
