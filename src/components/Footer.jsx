import React from 'react';
import logo from '../assets/logo.png';

export default function Footer({ onOpenAdmin, isAuthenticated }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-blue-600/50 text-white relative border-t-[6px] border-black z-10 font-sans py-4 md:py-6 px-4 sm:px-6 overflow-hidden">

      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full overflow-hidden select-none pointer-events-none opacity-[0.04] z-0">
        <div
          className="flex gap-8 animate-marquee whitespace-nowrap text-[clamp(2.5rem,7vw,6.5rem)] font-black uppercase tracking-tighter text-white"
          style={{ filter: 'url(#liquid-text-filter)' }}
        >
          <span>I AM A FRONTEND DEVELOPER • REACT EXPERT • UI/UX BUILDER •&nbsp;</span>
          <span>I AM A FRONTEND DEVELOPER • REACT EXPERT • UI/UX BUILDER •&nbsp;</span>
          <span>I AM A FRONTEND DEVELOPER • REACT EXPERT • UI/UX BUILDER •&nbsp;</span>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="relative z-10 max-w-[1440px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6 md:gap-8 text-white">

        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <img
            src={logo}
            alt="MD Kaif Web Development Logo"
            className="w-16 h-16 lg:w-32 lg:h-32 rounded-2xl object-cover border-[2.5px] border-black shadow-sm flex-shrink-0"
          />
          {/* <div className="flex items-center gap-1">
            <div className="bg-white text-black font-black tracking-tight text-xs px-2.5 py-1 rounded-xl rounded-bl-sm relative shadow-sm">
              MD
              <div className="absolute -bottom-1 left-0 w-2.5 h-2.5 bg-white" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}></div>
            </div>
            <div className="bg-[#CCFF00] text-black font-black text-xs px-2.5 py-1 rounded-full border-[1.2px] border-white shadow-sm">
              KAIF
            </div>
          </div> */}
        </div>

        {/* Copyright and credits */}
        <div className="flex flex-col md:flex-row items-center gap-3 md:gap-8 text-xs font-bold text-white/80 text-center md:text-left">
          <span>&copy; {currentYear} PORTFOLIO. All rights reserved.</span>
          <span className="hidden md:inline text-white/10">|</span>
          <span>Built with React, Framer Motion &amp; Tailwind CSS</span>
          {onOpenAdmin && (
            <>
              <span className="hidden md:inline text-white/10">|</span>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-3 py-1 rounded-full border border-white/40 text-white hover:bg-[#CCFF00] hover:text-black hover:border-black transition-colors text-[11px] font-black uppercase cursor-pointer"
              >
                {isAuthenticated ? 'Dashboard' : 'Admin Login'}
              </button>
            </>
          )}
        </div>

      </div>
    </footer>
  );
}
