import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { signInWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import logo from '../assets/logo.png';

const ADMIN_GOOGLE_EMAIL = 'kaif45305@gmail.com';

function getAuthErrorMessage(error) {
  switch (error?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment before trying again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in Firebase Authentication.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing login.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups and try again.';
    case 'auth/cancelled-popup-request':
      return 'Sign-in request was cancelled. Please try again.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    case 'auth/unauthorized-domain':
      return `This domain (${window.location.hostname}) is not authorized for Google Sign-In. Add it in Firebase Console → Authentication → Settings → Authorized domains.`;
    default:
      return error?.message || 'Unable to sign in. Please try again.';
  }
}

export default function Login({ onLoginSuccess, onBack }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const isBusy = isLoading || isGoogleLoading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!auth) {
      setErrorMessage('Firebase is not configured. Check your VITE_FIREBASE_* values in .env.');
      return;
    }

    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      onLoginSuccess?.();
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage('');

    if (!auth || !googleProvider) {
      setErrorMessage('Firebase is not configured. Check your VITE_FIREBASE_* values in .env.');
      return;
    }

    setIsGoogleLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const signedInEmail = result?.user?.email?.trim().toLowerCase();

      if (signedInEmail !== ADMIN_GOOGLE_EMAIL) {
        await signOut(auth);
        setErrorMessage('You are not an admin.');
        return;
      }

      onLoginSuccess?.();
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0038FF] text-white font-sans selection:bg-[#CCFF00] selection:text-black relative overflow-x-hidden w-full flex flex-col">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none z-0"></div>

      {/* Top Header */}
      <header className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 md:px-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <img
            src={logo}
            alt="MD Kaif Logo"
            className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-xl object-cover border-[1.5px] border-white shadow-sm shrink-0"
          />
          <div className="flex items-center gap-1">
            <div className="bg-white text-black font-black tracking-tight text-[11px] sm:text-xs md:text-sm px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-2xl rounded-bl-sm relative shadow-sm">
              ADMIN
              <div className="absolute -bottom-1.5 left-0 w-3 h-3 bg-white" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}></div>
            </div>
            <div className="bg-[#CCFF00] text-black font-black text-[11px] sm:text-xs md:text-sm px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border-[1.5px] border-white shadow-sm">
              LOGIN
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 rounded-full border-2 border-white text-white text-[11px] sm:text-xs md:text-sm font-black hover:bg-white hover:text-[#0038FF] transition-all cursor-pointer uppercase shadow-md shrink-0 whitespace-nowrap"
        >
          <ArrowLeft size={16} /> Back to Portfolio
        </button>
      </header>

      {/* Centered Login Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full max-w-md rounded-[1.75rem] sm:rounded-[2.25rem] border-[3px] md:border-[4px] border-black bg-white p-6 sm:p-8 md:p-10 shadow-[6px_6px_0px_#000] md:shadow-[8px_8px_0px_#000] text-black"
        >
          <div className="flex flex-col gap-1.5 mb-6">
            <span className="text-[11px] uppercase tracking-widest font-black text-[#0038FF]">
              // Firebase Admin Access
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-black uppercase">
              Sign In
            </h1>
            <p className="text-xs sm:text-sm font-bold text-black/60 leading-relaxed">
              Log in with your Firebase Auth account to view and manage client contact submissions.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Email */}
            <div className="flex flex-col gap-2">
              <label htmlFor="login-email" className="text-xs uppercase tracking-wider font-black text-black">
                Email Address
              </label>
              <div className="flex items-center gap-2.5 bg-[#F8F9FA] border-[3.5px] border-black rounded-2xl px-4 py-3 focus-within:bg-white transition-colors">
                <Mail size={16} className="text-[#0038FF] shrink-0" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full bg-transparent text-black placeholder-black/40 focus:outline-none text-sm font-black"
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col gap-2">
              <label htmlFor="login-password" className="text-xs uppercase tracking-wider font-black text-black">
                Password
              </label>
              <div className="flex items-center gap-2.5 bg-[#F8F9FA] border-[3.5px] border-black rounded-2xl px-4 py-3 focus-within:bg-white transition-colors">
                <Lock size={16} className="text-[#0038FF] shrink-0" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-transparent text-black placeholder-black/40 focus:outline-none text-sm font-black"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-black/60 hover:text-black transition-colors cursor-pointer shrink-0"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error Feedback */}
            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 rounded-2xl border-[3px] border-black bg-red-200 text-black text-xs font-black shadow-[3px_3px_0px_#000]"
              >
                {errorMessage}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isBusy}
              className="mt-1 py-4 px-6 text-sm font-black uppercase text-black bg-[#CCFF00] hover:bg-black hover:text-white border-[3px] border-black rounded-2xl shadow-[4px_4px_0px_#000] hover:shadow-[2px_2px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-200 text-center cursor-pointer w-full disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Signing In...' : 'Login to Dashboard'}
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-[2px] flex-1 bg-black/15"></div>
            <span className="text-[11px] font-black uppercase tracking-widest text-black/45">
              Or
            </span>
            <div className="h-[2px] flex-1 bg-black/15"></div>
          </div>

          {/* Continue with Google Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isBusy}
            className="w-full py-3.5 px-6 text-sm font-black uppercase text-black bg-white hover:bg-[#F8F9FA] border-[3px] border-black rounded-2xl shadow-[4px_4px_0px_#000] hover:shadow-[2px_2px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.72-2.46 1.15-4.22 1.15-3.24 0-5.99-2.19-6.97-5.14H1.02v3.14C3.03 21.14 7.19 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.03 14c-.25-.72-.39-1.49-.39-2.28 0-.79.14-1.56.39-2.28V6.3H1.02A11.98 11.98 0 0 0 0 11.72c0 1.93.46 3.75 1.02 5.42L5.03 14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.58c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.09 15.3 0 12 0 7.19 0 3.03 2.86 1.02 6.3l4.01 3.14C6.01 6.77 8.76 4.58 12 4.58z"
              />
            </svg>
            <span>{isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
          </button>
        </motion.div>
      </main>
    </div>
  );
}
