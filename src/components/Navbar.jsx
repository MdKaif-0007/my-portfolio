import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import logo from '../assets/logo.png';

const navLinks = [
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Projects', href: '#projects' },
  { name: 'Experience', href: '#experience' },
  { name: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
        ? 'bg-[#0038FF]/95 backdrop-blur-md  py-3 md:py-4 shadow-lg'
        : 'bg-transparent py-4 md:py-6'
        }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 flex items-center justify-between gap-2" style={scrolled ? {} : { filter: 'url(#liquid-text-filter)' }}>
        {/* Logo */}
        <a href="#home" className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* <img
            src={logo}
            alt="MD Kaif Logo"
            className="w-9 h-9 md:w-10 md:h-10 rounded-xl object-cover border-[1.5px] border-white shadow-sm shrink-0"
          /> */}
          <div className="flex items-center gap-1">
            <div className="bg-white text-black font-black tracking-tight text-[11px] sm:text-xs md:text-sm px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-2xl rounded-bl-sm relative shadow-sm">
              MD
              <div className="absolute -bottom-1.5 left-0 w-3 h-3 bg-white" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}></div>
            </div>
            <div className="bg-[#CCFF00] text-black font-black text-[11px] sm:text-xs md:text-sm px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border-[1.5px] border-white shadow-sm">
              KAIF
            </div>
          </div>
        </a>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center space-x-1.5 lg:space-x-2">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="px-3 lg:px-4 py-1.5 rounded-full border border-white/20 text-white text-xs font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* Connect / Let's Talk Button */}
        <div className="hidden md:block shrink-0">
          <a
            href="#contact"
            className="px-4 lg:px-6 py-2 rounded-full border border-white text-white text-xs md:text-sm font-semibold hover:bg-white hover:text-[#0038FF] transition-all inline-block whitespace-nowrap"
          >
            Let's talk
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 text-white hover:text-[#CCFF00] transition-colors"
          aria-label="Toggle menu"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="md:hidden overflow-hidden border-b border-white/10 bg-[#0038FF]/95 backdrop-blur-md shadow-xl"
          >
            <div className="px-4 sm:px-6 py-5 flex flex-col space-y-3" style={scrolled ? {} : { filter: 'url(#liquid-text-filter)' }}>
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="text-base font-bold text-white hover:text-[#CCFF00] transition-colors py-2.5 border-b border-white/10"
                >
                  {link.name}
                </a>
              ))}
              <a
                href="#contact"
                onClick={() => setIsOpen(false)}
                className="mt-2 w-full py-3 text-center text-xs font-black text-black bg-[#CCFF00] rounded-xl hover:bg-white transition-colors block uppercase"
              >
                Let's Talk
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
