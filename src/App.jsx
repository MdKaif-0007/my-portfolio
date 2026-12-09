// Main Portfolio App Component
import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Contact from './components/Contact';
import Footer from './components/Footer';
import AllProjects from './components/AllProjects';
import Login from './components/Login';
import DashboardContact from './components/DashboardContact';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import Lenis from 'lenis';

const LiquidFilter = () => {
  const [freq, setFreq] = useState({ x: 0.02, y: 0.05 });

  useEffect(() => {
    let animationFrameId;
    const startTime = Date.now();

    const updateFilter = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      // Smooth, slow fluid waving behavior
      const xFreq = 0.015 + Math.sin(elapsed * 0.4) * 0.005;
      const yFreq = 0.035 + Math.cos(elapsed * 0.25) * 0.015;
      setFreq({ x: xFreq, y: yFreq });
      animationFrameId = requestAnimationFrame(updateFilter);
    };

    animationFrameId = requestAnimationFrame(updateFilter);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  return (
    <svg style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}>
      <defs>
        <filter id="liquid-text-filter">
          <feTurbulence
            type="fractalNoise"
            baseFrequency={`${freq.x} ${freq.y}`}
            numOctaves="2"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="15"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
};

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(auth));

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      const isGoogleUser = currentUser?.providerData?.some(
        (provider) => provider.providerId === 'google.com'
      );
      const isAuthorizedGoogleAdmin =
        currentUser?.email?.trim().toLowerCase() === 'kaif45305@gmail.com';

      if (isGoogleUser && !isAuthorizedGoogleAdmin) {
        setUser(null);
        setAuthLoading(false);
        return;
      }

      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
      cancelAnimationFrame(rafId);
    };
  }, [currentPath]);

  const navigateTo = (path) => {
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const handleViewAll = () => {
    navigateTo('/all-projects');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleCloseAll = () => {
    navigateTo('/');
    // Smoothly scroll back to the projects section on return
    setTimeout(() => {
      const element = document.getElementById('projects');
      if (element) {
        element.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
    }, 50);
  };

  const handleLoginSuccess = () => {
    navigateTo('/dashboard');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleLogout = async () => {
    navigateTo('/');
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (auth) {
      await signOut(auth);
    }
  };

  const isAllProjects = currentPath === '/all-projects';
  const isLogin = currentPath === '/login';
  const isDashboard = currentPath === '/dashboard' || currentPath === '/dashboard-contact';

  const renderContent = () => {
    if (isAllProjects) {
      return <AllProjects onClose={handleCloseAll} />;
    }

    if (isDashboard) {
      if (authLoading) {
        return (
          <div className="min-h-screen bg-[#0038FF] flex items-center justify-center px-6">
            <div className="bg-white text-black border-[3px] border-black rounded-2xl px-6 py-4 font-black text-sm shadow-[4px_4px_0px_#000]">
              Checking authentication...
            </div>
          </div>
        );
      }
      if (!user) {
        return (
          <Login
            onLoginSuccess={handleLoginSuccess}
            onBack={() => navigateTo('/')}
          />
        );
      }
      return (
        <DashboardContact
          user={user}
          onLogout={handleLogout}
          onGoHome={() => navigateTo('/')}
        />
      );
    }

    if (isLogin) {
      if (user) {
        return (
          <DashboardContact
            user={user}
            onLogout={handleLogout}
            onGoHome={() => navigateTo('/')}
          />
        );
      }
      return (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onBack={() => navigateTo('/')}
        />
      );
    }

    return (
      <>
        <Navbar />
        <main className="relative w-full">
          <Hero />
          <div className="relative z-10 mt-[100vh] w-full shadow-[0_-15px_30px_rgba(0,0,0,0.15)]">
            <About />
            <Skills />
            <Projects onViewAll={handleViewAll} />
            <Experience />
            <Contact />
            <Footer
              onOpenAdmin={() => navigateTo(user ? '/dashboard' : '/login')}
              isAuthenticated={Boolean(user)}
            />
          </div>
        </main>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-[#0038FF] text-white font-sans selection:bg-[#CCFF00] selection:text-black relative overflow-x-clip w-full scroll-smooth">
      <LiquidFilter />
      {renderContent()}
    </div>
  );
}
