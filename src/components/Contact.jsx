import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Mail, Phone, X } from 'lucide-react';
import Confetti from 'react-confetti';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const SERVICES = ['Website', 'Mobile App'];
const MIN_BUDGET = 11000;
const MAX_BUDGET = 10000000;

export default function Contact() {
  const [selectedService, setSelectedService] = useState('Website');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [budget, setBudget] = useState(String(MIN_BUDGET));
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [windowSize, setWindowSize] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    if (!showSuccessDialog) return;

    const updateSize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowSuccessDialog(false);
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showSuccessDialog]);

  const numericBudget = budget === '' ? MIN_BUDGET : Math.min(MAX_BUDGET, Math.max(MIN_BUDGET, Number(budget)));
  const budgetProgress = ((numericBudget - MIN_BUDGET) / (MAX_BUDGET - MIN_BUDGET)) * 100;

  const handleBudgetInput = (e) => {
    const digits = e.target.value.replace(/[^\d]/g, '');
    if (!digits) {
      setBudget('');
      return;
    }
    const clamped = Math.min(MAX_BUDGET, Number(digits));
    setBudget(String(clamped));
  };

  const handleBudgetBlur = () => {
    if (budget === '' || Number(budget) < MIN_BUDGET) {
      setBudget(String(MIN_BUDGET));
    }
  };

  const handleSliderChange = (e) => {
    setBudget(e.target.value);
  };

  const formattedBudget = budget === '' ? '' : Number(budget).toLocaleString('en-IN');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus(null);

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (
      !SERVICES.includes(selectedService) ||
      !trimmedName ||
      !trimmedPhone ||
      !trimmedEmail ||
      !trimmedMessage ||
      !Number.isFinite(numericBudget) ||
      numericBudget < 0
    ) {
      setSubmitStatus({
        type: 'error',
        text: 'Please fill in all required fields with valid details.',
      });
      return;
    }

    if (!db) {
      setSubmitStatus({
        type: 'error',
        text: 'Firebase is not configured yet. Add your VITE_FIREBASE_* keys to .env.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const docRef = await addDoc(collection(db, 'portfolio_inquiries'), {
        service: selectedService,
        name: trimmedName,
        phone: trimmedPhone,
        email: trimmedEmail,
        budget: numericBudget,
        message: trimmedMessage,
        createdAt: serverTimestamp(),
      });

      // Notify owner devices via Vercel serverless endpoint (works on Spark plan without Blaze Cloud Functions)
      void fetch('/api/notify-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          inquiryId: docRef.id,
          service: selectedService,
          name: trimmedName,
          phone: trimmedPhone,
          email: trimmedEmail,
          budget: numericBudget,
          message: trimmedMessage,
        }),
      }).catch(() => {});

      setSelectedService('Website');
      setName('');
      setPhone('');
      setEmail('');
      setBudget(String(MIN_BUDGET));
      setMessage('');
      setSubmitStatus(null);
      setShowSuccessDialog(true);
    } catch (error) {
      console.error('Error saving inquiry to Firestore:', error);
      setSubmitStatus({
        type: 'error',
        text: 'Something went wrong while sending your inquiry. Please try again or use WhatsApp.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsApp = () => {
    const rawWhatsApp = import.meta.env.VITE_WHATSAPP_NUMBER || '917439014316';
    const digits = rawWhatsApp.replace(/[^\d]/g, '');
    const whatsappNumber = digits.length === 10 ? `91${digits}` : digits;
    const lines = [
      `Hi, I'd like to start a project!`,
      `Service: ${selectedService}`,
      `Budget: ₹${numericBudget.toLocaleString('en-IN')}`,
      name.trim() ? `Name: ${name.trim()}` : null,
      phone.trim() ? `Phone: ${phone.trim()}` : null,
      email.trim() ? `Email: ${email.trim()}` : null,
      message.trim() ? `Project: ${message.trim()}` : null,
    ].filter(Boolean);

    const baseUrl = whatsappNumber ? `https://wa.me/${whatsappNumber}` : 'https://wa.me/';
    const url = `${baseUrl}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="contact" className="bg-blue-600/50 text-white py-16 sm:py-24 md:py-32 px-4 sm:px-6 relative overflow-hidden shadow-[0_-20px_50px_rgba(0,0,0,0.15)] z-20">

      <div className="max-w-6xl mx-auto relative z-10">

        {/* Header */}
        <div className="flex flex-col mb-10 md:mb-12">
          <span className="text-xs uppercase tracking-widest text-[#CCFF00] font-black block mb-4">
            // Let's Connect
          </span>
          <h2
            className="text-[clamp(2.2rem,8vw,90px)] font-black leading-[0.85] tracking-tighter text-white uppercase mb-6"
            style={{
              fontFamily: '"Arial Black", Impact, sans-serif',
              textShadow: '1px 1px 0 #001A99, 2px 2px 0 #001A99, 3px 3px 0 #001A99, 4px 4px 0 #001A99, 5px 5px 0 #001A99, 6px 6px 0 #001A99, 7px 7px 0 #001A99, 8px 8px 0 #001A99',
              filter: 'url(#liquid-text-filter)'
            }}
          >
            LET'S CONNECT
          </h2>
          <p className="text-sm md:text-base font-bold text-white/80 max-w-xl leading-relaxed">
            Ready to build custom web architectures, design systems, or launch scalable web projects? Send a message or reach out via my social channels.
          </p>
        </div>

        {/* Neo-Brutalist Grid Board */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 md:gap-12 mt-8 md:mt-12 items-stretch">

          {/* Left Column - Contact Channels Cards */}
          <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-5 justify-start">

            {/* Email Card */}
            <motion.a
              href="mailto:kaif45305@gmail.com"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-[#CCFF00] text-black p-5 sm:p-6 border-[3px] border-black rounded-[1.5rem] sm:rounded-[2rem] shadow-[4px_4px_0px_#000] hover:shadow-[8px_8px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all duration-200 flex items-center gap-4 cursor-pointer"
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-black flex items-center justify-center bg-white flex-shrink-0">
                <Mail size={18} className="text-black" />
              </div>
              <div className="flex flex-col text-left overflow-hidden min-w-0">
                <span className="text-[10px] uppercase tracking-widest font-black text-black/55">Send an Email</span>
                <span className="text-xs md:text-sm font-black truncate">kaif45305@gmail.com</span>
              </div>
            </motion.a>

            {/* Phone Card */}
            <motion.a
              href="tel:+917439014316"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="bg-cyan-300 text-black p-5 sm:p-6 border-[3px] border-black rounded-[1.5rem] sm:rounded-[2rem] shadow-[4px_4px_0px_#000] hover:shadow-[8px_8px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all duration-200 flex items-center gap-4 cursor-pointer"
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-black flex items-center justify-center bg-white flex-shrink-0">
                <Phone size={18} className="text-black" />
              </div>
              <div className="flex flex-col text-left overflow-hidden min-w-0">
                <span className="text-[10px] uppercase tracking-widest font-black text-black/55">Call Directly</span>
                <span className="text-xs md:text-sm font-black truncate">+91 7439014316</span>
              </div>
            </motion.a>

            {/* LinkedIn Card */}
            <motion.a
              href="https://www.linkedin.com/in/md-kaif-314603252/"
              target="_blank"
              rel="noreferrer"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-pink-300 text-black p-5 sm:p-6 border-[3px] border-black rounded-[1.5rem] sm:rounded-[2rem] shadow-[4px_4px_0px_#000] hover:shadow-[8px_8px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all duration-200 flex items-center gap-4 cursor-pointer"
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-black flex items-center justify-center bg-white flex-shrink-0">
                <svg className="w-5 h-5 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </div>
              <div className="flex flex-col text-left overflow-hidden min-w-0">
                <span className="text-[10px] uppercase tracking-widest font-black text-black/55">LinkedIn Connect</span>
                <span className="text-xs md:text-sm font-black truncate">linkedin.com/in/md-kaif-314603252</span>
              </div>
            </motion.a>

            {/* GitHub Card */}
            <motion.a
              href="https://github.com/MdKaif-0007"
              target="_blank"
              rel="noreferrer"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-orange-300 text-black p-5 sm:p-6 border-[3px] border-black rounded-[1.5rem] sm:rounded-[2rem] shadow-[4px_4px_0px_#000] hover:shadow-[8px_8px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all duration-200 flex items-center gap-4 cursor-pointer"
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-black flex items-center justify-center bg-white flex-shrink-0">
                <svg className="w-5 h-5 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                  <path d="M9 18c-4.51 2-5-2-7-2" />
                </svg>
              </div>
              <div className="flex flex-col text-left overflow-hidden min-w-0">
                <span className="text-[10px] uppercase tracking-widest font-black text-black/55">GitHub Profile</span>
                <span className="text-xs md:text-sm font-black truncate">github.com/MdKaif-0007</span>
              </div>
            </motion.a>

            {/* WhatsApp Card */}
            <motion.button
              type="button"
              onClick={handleWhatsApp}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="w-full bg-[#25D366] text-black p-5 sm:p-6 border-[3px] border-black rounded-[1.5rem] sm:rounded-[2rem] shadow-[4px_4px_0px_#000] hover:shadow-[8px_8px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all duration-200 flex items-center gap-4 cursor-pointer"
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-black flex items-center justify-center bg-white flex-shrink-0">
                <svg className="w-5 h-5 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              </div>
              <div className="flex flex-col text-left overflow-hidden min-w-0">
                <span className="text-[10px] uppercase tracking-widest font-black text-black/55">WhatsApp Chat</span>
                <span className="text-xs md:text-sm font-black truncate">Start instant project chat • +91 7439014316</span>
              </div>
            </motion.button>

          </div>

          {/* Right Column - Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="lg:col-span-7 rounded-[1.75rem] sm:rounded-[2rem] md:rounded-[2.5rem] border-[3px] md:border-[4px] border-black bg-white p-5 sm:p-8 md:p-10 shadow-[5px_5px_0px_#000] md:shadow-[8px_8px_0px_#000] text-black flex flex-col justify-between"
          >
            <form onSubmit={handleSubmit} className="flex flex-col gap-5 sm:gap-6">
              {/* Form Intro Header */}
              <div className="flex flex-col gap-1">
                <span className="text-[11px] sm:text-xs uppercase tracking-widest font-black text-[#0038FF] leading-relaxed underline underline-offset-4">
                  Tell us what you want to build.
                </span>
              </div>

              {/* Service Selector */}
              <div className="flex flex-col gap-2.5">
                <span className="text-xs uppercase tracking-wider font-black text-black">
                  SERVICE
                </span>
                <div className="flex flex-wrap gap-2">
                  {SERVICES.map((service) => {
                    const isActive = selectedService === service;
                    return (
                      <button
                        key={service}
                        type="button"
                        onClick={() => setSelectedService(service)}
                        className={`px-3.5 py-2 text-xs font-black rounded-full border-[2.5px] border-black transition-all duration-150 cursor-pointer ${isActive
                          ? 'bg-[#CCFF00] text-black shadow-[3px_3px_0px_#000]'
                          : 'bg-[#F8F9FA] text-black hover:bg-[#CCFF00]/40'
                          }`}
                      >
                        {service}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Name Input */}
              <div className="flex flex-col gap-2">
                <label htmlFor="name" className="text-xs uppercase tracking-wider font-black text-black">
                  Your Name
                </label>
                <input
                  type="text"
                  id="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="bg-[#F8F9FA] border-[3.5px] border-black text-black placeholder-black/40 focus:outline-none focus:bg-white rounded-2xl py-3.5 px-4 transition-all duration-200 text-sm font-black"
                />
              </div>

              {/* Phone & Email Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="phone" className="text-xs uppercase tracking-wider font-black text-black">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone number"
                    className="bg-[#F8F9FA] border-[3.5px] border-black text-black placeholder-black/40 focus:outline-none focus:bg-white rounded-2xl py-3.5 px-4 transition-all duration-200 text-sm font-black"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className="text-xs uppercase tracking-wider font-black text-black">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="bg-[#F8F9FA] border-[3.5px] border-black text-black placeholder-black/40 focus:outline-none focus:bg-white rounded-2xl py-3.5 px-4 transition-all duration-200 text-sm font-black"
                  />
                </div>
              </div>

              {/* Budget Slider & Input */}
              <div className="flex flex-col gap-2.5">
                <label htmlFor="budget-input" className="text-xs uppercase tracking-wider font-black text-black">
                  BUDGET
                </label>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Left Side: Progress Bar */}
                  <div className="flex-1 flex flex-col gap-2 min-w-0">
                    <div className="relative flex items-center h-10">
                      <div className="w-full h-3 bg-[#F8F9FA] border-2 border-black rounded-2xl overflow-hidden">
                        <div
                          className="h-full bg-[#CCFF00] transition-all duration-75"
                          style={{ width: `${budgetProgress}%` }}
                        />
                      </div>
                      <input
                        type="range"
                        aria-label="Project budget slider"
                        min={MIN_BUDGET}
                        max={MAX_BUDGET}
                        step={1000}
                        value={numericBudget}
                        onChange={handleSliderChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <div
                        className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-10 rounded-2xl bg-[#0038FF] border-[2.5px] border-black shadow-[2px_2px_0px_#000]"
                        style={{ left: `clamp(10px, ${budgetProgress}%, calc(100% - 10px))` }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-black/60">
                      <span>₹11,000</span>
                      <span>₹1 Cr</span>
                    </div>
                  </div>

                  {/* Right Side: Custom Input Field */}
                  <div className="w-full flex items-center gap-2 bg-[#F8F9FA] border-[3.5px] border-black rounded-2xl py-3 px-4 focus-within:bg-white transition-colors sm:w-44 md:w-48 shrink-0">
                    <span className="text-sm font-black text-[#0038FF]">₹</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      id="budget-input"
                      value={formattedBudget}
                      onChange={handleBudgetInput}
                      onBlur={handleBudgetBlur}
                      placeholder="Set budget"
                      className="w-full bg-transparent text-black placeholder-black/40 focus:outline-none text-sm font-black text-right"
                    />
                  </div>
                </div>
              </div>

              {/* Message Input */}
              <div className="flex flex-col gap-2">
                <label htmlFor="message" className="text-xs uppercase tracking-wider font-black text-black">
                  Message
                </label>
                <textarea
                  id="message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about the project"
                  className="bg-[#F8F9FA] border-[3.5px] border-black text-black placeholder-black/40 focus:outline-none focus:bg-white rounded-2xl py-3.5 px-4 transition-all duration-200 text-sm font-black resize-none"
                />
              </div>

              {/* Error Feedback Banner */}
              {submitStatus?.type === 'error' && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="p-3.5 rounded-2xl border-[3px] border-black bg-red-200 text-black text-xs font-black shadow-[3px_3px_0px_#000]"
                >
                  {submitStatus.text}
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 py-4 px-6 text-sm font-black uppercase text-black bg-[#CCFF00] hover:bg-black hover:text-white border-[3px] border-black rounded-2xl shadow-[4px_4px_0px_#000] hover:shadow-[2px_2px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-200 text-center cursor-pointer w-full block disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-[#CCFF00] disabled:hover:text-black disabled:hover:translate-x-0 disabled:hover:translate-y-0"
              >
                {isSubmitting ? 'Sending...' : 'Send'}
              </button>

              <p className="text-center text-xs font-bold text-black/60">
                We reply within 24 hours. No spam, ever.
              </p>
            </form>
          </motion.div>

        </div>

      </div>

      {/* Submission Success Dialog & Confetti Portal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <>
            {showSuccessDialog && (
              <Confetti
                width={windowSize.width}
                height={windowSize.height}
                numberOfPieces={260}
                recycle={true}
                colors={['#CCFF00', '#0038FF', '#FFFFFF', '#FF6B9D', '#25D366', '#FFA94D']}
                style={{ position: 'fixed', inset: 0, zIndex: 110, pointerEvents: 'none' }}
              />
            )}

            <AnimatePresence>
              {showSuccessDialog && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowSuccessDialog(false)}
                  className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="inquiry-success-title"
                >
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.92, opacity: 0, y: 12 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-md bg-white text-black border-[4px] border-black rounded-[2rem] p-6 sm:p-8 shadow-[8px_8px_0px_#000] text-center"
                  >
                    <button
                      type="button"
                      onClick={() => setShowSuccessDialog(false)}
                      aria-label="Close confirmation dialog"
                      className="absolute top-4 right-4 w-9 h-9 rounded-full border-2 border-black bg-[#F8F9FA] hover:bg-[#CCFF00] flex items-center justify-center shadow-[2px_2px_0px_#000] transition-colors cursor-pointer"
                    >
                      <X size={16} className="text-black" />
                    </button>

                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#CCFF00] border-[3px] border-black shadow-[4px_4px_0px_#000] flex items-center justify-center">
                      <CheckCircle2 size={32} className="text-black" />
                    </div>

                    <span className="text-[11px] uppercase tracking-widest font-black text-[#0038FF] block mb-2">
                      // Submission Confirmed
                    </span>

                    <h3
                      id="inquiry-success-title"
                      className="text-xl sm:text-2xl font-black text-black leading-snug mb-3"
                    >
                      Inquiry sent! Thank you, we will reply within 24 hours.
                    </h3>

                    <p className="text-xs sm:text-sm font-bold text-black/65 mb-6">
                      Your project details have been saved. We will get back to you shortly via email or WhatsApp.
                    </p>

                    <button
                      type="button"
                      onClick={() => setShowSuccessDialog(false)}
                      className="w-full py-3.5 px-6 text-sm font-black uppercase text-black bg-[#CCFF00] hover:bg-black hover:text-white border-[3px] border-black rounded-2xl shadow-[4px_4px_0px_#000] hover:shadow-[2px_2px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-200 cursor-pointer"
                    >
                      Done
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </>,
          document.body
        )}
    </section>
  );
}
