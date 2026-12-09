import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Bell, BellRing, ChevronDown, ChevronLeft, ChevronRight, LogOut, Mail, Phone, Search, Trash2 } from 'lucide-react';
import { collection, deleteDoc, doc, onSnapshot } from 'firebase/firestore';
import { auth, db, registerOwnerPushToken, subscribeForegroundPush } from '../firebase';
import logo from '../assets/logo.png';

const SERVICE_FILTERS = ['All', 'Website', 'Mobile App'];
const PAGE_SIZE_OPTIONS = [20, 50, 100];

function formatDateTime(timestamp) {
  if (!timestamp) return 'Just now';
  try {
    const date = typeof timestamp.toDate === 'function' ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Just now';
  }
}

function formatBudget(budget) {
  if (typeof budget !== 'number' || Number.isNaN(budget)) return 'Not specified';
  return `₹${budget.toLocaleString('en-IN')}`;
}

export default function DashboardContact({ user, onLogout, onGoHome }) {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [expandedIds, setExpandedIds] = useState({});
  const [pushLoading, setPushLoading] = useState(false);
  const [pushStatus, setPushStatus] = useState(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });
  const [pushFeedback, setPushFeedback] = useState('');
  const [liveAlert, setLiveAlert] = useState(null);
  const initialSnapshotLoadedRef = useRef(false);
  const seenInquiryIdsRef = useRef(new Set());
  const notifiedInquiryIdsRef = useRef(new Set());

  const triggerDeviceNotification = useCallback(async ({ title, body, tag, url = '/dashboard', inquiryId }) => {
    if (inquiryId) {
      if (notifiedInquiryIdsRef.current.has(inquiryId)) {
        return { shown: false, reason: 'duplicate' };
      }
      notifiedInquiryIdsRef.current.add(inquiryId);
    }

    setLiveAlert({
      id: tag || String(Date.now()),
      title,
      body,
    });

    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
      return { shown: false, reason: 'permission' };
    }

    const options = {
      body,
      icon: '/web-app-manifest-192x192.png',
      badge: '/favicon-96x96.png',
      tag: tag || `portfolio-alert-${Date.now()}`,
      renotify: true,
      data: { url },
    };

    try {
      const registration =
        (await navigator.serviceWorker?.getRegistration()) ||
        (await Promise.race([
          navigator.serviceWorker?.ready,
          new Promise((resolve) => setTimeout(() => resolve(null), 1500)),
        ]));

      if (registration?.active) {
        try {
          await registration.showNotification(title, options);
          return { shown: true, method: 'sw' };
        } catch (swErr) {
          console.warn('SW showNotification failed, falling back to window Notification:', swErr);
        }
      }

      const desktopNotice = new Notification(title, options);
      desktopNotice.onclick = () => {
        window.focus();
      };
      return { shown: true, method: 'window' };
    } catch (err) {
      console.error('Failed to display browser notification:', err);
      return { shown: false, reason: 'error', error: err };
    }
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    let unsubscribe = () => {};
    let active = true;

    subscribeForegroundPush(async (payload) => {
      if (!active) return;
      const title = payload?.notification?.title || payload?.data?.title || 'New Portfolio Inquiry';
      const body = payload?.notification?.body || payload?.data?.body || '';
      const inquiryId = payload?.data?.inquiryId || undefined;
      setPushFeedback(body ? `${title}: ${body}` : title);

      await triggerDeviceNotification({
        title,
        body,
        tag: inquiryId ? `inquiry-${inquiryId}` : `fcm-${Date.now()}`,
        url: payload?.data?.url || '/dashboard',
        inquiryId,
      });
    }).then((unsub) => {
      if (active) {
        unsubscribe = unsub;
      } else {
        unsub?.();
      }
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [user, triggerDeviceNotification]);

  const handleEnablePush = async () => {
    setPushLoading(true);
    setPushFeedback('');
    try {
      const result = await registerOwnerPushToken();
      setPushStatus(result.status);
      setPushFeedback(result.message);
    } catch (error) {
      console.error('Failed to enable push notifications:', error);
      setPushFeedback(error?.message || 'Could not enable push notifications.');
    } finally {
      setPushLoading(false);
    }
  };

  const handleTestNotification = async () => {
    try {
      if (typeof Notification === 'undefined') {
        setPushFeedback('Browser notifications are not supported in this browser.');
        return;
      }
      if (Notification.permission !== 'granted') {
        setPushFeedback('Please click "Enable Push Alerts" and allow notifications first.');
        return;
      }
      const res = await triggerDeviceNotification({
        title: 'Test Alert - Portfolio Inbox',
        body: 'Notifications are active on this device.',
        tag: `portfolio-test-alert-${Date.now()}`,
        url: '/dashboard',
      });
      if (res.shown) {
        setPushFeedback(
          'Test notification sent! If no banner popped up on desktop, allow browser notifications in Windows/macOS Settings and turn off Do Not Disturb.'
        );
      } else {
        setPushFeedback('Browser permission is granted, but the OS notification could not be displayed.');
      }
    } catch (error) {
      console.error('Failed to trigger test notification:', error);
      setPushFeedback(error?.message || 'Could not display test notification.');
    }
  };

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  useEffect(() => {
    if (!db || !user) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let unsubscribe = () => { };

    const subscribe = async () => {
      setLoading(true);
      try {
        await user.getIdToken();
      } catch (tokenErr) {
        console.error('Failed to get Firebase auth token:', tokenErr);
      }

      if (cancelled) return;

      initialSnapshotLoadedRef.current = false;
      seenInquiryIdsRef.current = new Set();

      const inquiriesRef = collection(db, 'portfolio_inquiries');
      unsubscribe = onSnapshot(
        inquiriesRef,
        (snapshot) => {
          const docs = snapshot.docs
            .map((item) => ({
              id: item.id,
              ...item.data(),
            }))
            .sort((a, b) => {
              const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
              const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
              return bTime - aTime;
            });

          if (!initialSnapshotLoadedRef.current) {
            snapshot.docs.forEach((d) => seenInquiryIdsRef.current.add(d.id));
            initialSnapshotLoadedRef.current = true;
          } else {
            snapshot.docChanges().forEach((change) => {
              if (change.type === 'added' && !seenInquiryIdsRef.current.has(change.doc.id)) {
                seenInquiryIdsRef.current.add(change.doc.id);
                const lead = change.doc.data() || {};
                const service = lead.service || 'Project';
                const name = lead.name || 'New Client';
                const budgetText = formatBudget(lead.budget);
                const phoneText = lead.phone ? ` - ${lead.phone}` : '';
                triggerDeviceNotification({
                  title: `New ${service} Lead: ${name}`,
                  body: `${budgetText}${phoneText}`,
                  tag: `inquiry-${change.doc.id}`,
                  url: '/dashboard',
                  inquiryId: change.doc.id,
                });
              }
            });
          }

          setInquiries(docs);
          setErrorMsg('');
          setLoading(false);
        },
        (error) => {
          if (!auth?.currentUser) {
            setLoading(false);
            return;
          }
          console.error('Error loading inquiries:', error, {
            projectId: db?.app?.options?.projectId,
            uid: auth?.currentUser?.uid,
            email: auth?.currentUser?.email,
          });
          setErrorMsg(
            error?.code === 'permission-denied'
              ? `Permission denied reading portfolio_inquiries on project "${db?.app?.options?.projectId}". Make sure allow read, delete: if request.auth != null; is published in Firebase Console -> Firestore Database -> Rules.`
              : 'Failed to load inquiries from Firestore.'
          );
          setLoading(false);
        }
      );
    };

    subscribe();

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [user, reloadTick, triggerDeviceNotification]);

  const stats = useMemo(() => {
    const total = inquiries.length;
    const website = inquiries.filter((item) => item.service === 'Website').length;
    const mobileApp = inquiries.filter((item) => item.service === 'Mobile App').length;
    return { total, website, mobileApp };
  }, [inquiries]);

  const filteredInquiries = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return inquiries.filter((item) => {
      const matchesService = activeFilter === 'All' || item.service === activeFilter;
      if (!matchesService) return false;
      if (!needle) return true;

      return (
        String(item.name || '').toLowerCase().includes(needle) ||
        String(item.email || '').toLowerCase().includes(needle) ||
        String(item.phone || '').toLowerCase().includes(needle) ||
        String(item.message || '').toLowerCase().includes(needle)
      );
    });
  }, [inquiries, activeFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredInquiries.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedInquiries = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;
    return filteredInquiries.slice(startIndex, startIndex + pageSize);
  }, [filteredInquiries, safePage, pageSize]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = new Set([1, totalPages, safePage - 1, safePage, safePage + 1]);
    const sorted = Array.from(pages)
      .filter((p) => p >= 1 && p <= totalPages)
      .sort((a, b) => a - b);

    const withEllipsis = [];
    for (let i = 0; i < sorted.length; i += 1) {
      if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
        withEllipsis.push(`ellipsis-${sorted[i]}`);
      }
      withEllipsis.push(sorted[i]);
    }
    return withEllipsis;
  }, [totalPages, safePage]);

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (e) => {
    setPageSize(Number(e.target.value));
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    const next = Math.min(Math.max(1, page), totalPages);
    setCurrentPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startItem = filteredInquiries.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, filteredInquiries.length);

  const handleDelete = async (id) => {
    if (!db) return;
    if (!window.confirm('Delete this inquiry permanently?')) return;

    setDeletingId(id);
    try {
      await deleteDoc(doc(db, 'portfolio_inquiries', id));
    } catch (error) {
      console.error('Failed to delete inquiry:', error);
      setErrorMsg('Could not delete inquiry. Check Firestore permissions.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogoutClick = async () => {
    setIsLoggingOut(true);
    try {
      await onLogout?.();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const openWhatsAppReply = (item) => {
    const phoneDigits = String(item.phone || '').replace(/[^\d]/g, '');
    const text = `Hi ${item.name}, thanks for reaching out regarding your ${item.service} project (Budget: ${formatBudget(item.budget)})!`;
    const base = phoneDigits ? `https://wa.me/${phoneDigits}` : 'https://wa.me/';
    window.open(`${base}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-[#0038FF] text-white font-sans selection:bg-[#CCFF00] selection:text-black relative overflow-x-clip w-full pb-20">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none z-0"></div>

      {/* Top Header */}
      <header className="relative z-20 max-w-[1440px] mx-auto px-3 sm:px-6 py-3.5 sm:py-6 md:px-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink-0">
          <img
            src={logo}
            alt="MD Kaif Logo"
            className="w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-lg sm:rounded-xl object-cover border-[1.5px] border-white shadow-sm shrink-0"
          />
          <div className="flex items-center gap-1">
            <div className="bg-[#CCFF00] text-black font-black text-[10px] sm:text-xs md:text-sm px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border-[1.5px] border-white shadow-sm whitespace-nowrap">
              DASHBOARD
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {user?.email && (
            <span className="hidden md:inline-block px-3.5 py-1.5 rounded-full bg-white/10 border border-white/25 text-xs font-bold text-white truncate max-w-[220px]">
              {user.email}
            </span>
          )}
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full border-2 border-white text-white text-[10px] sm:text-xs font-black hover:bg-white hover:text-[#0038FF] transition-all cursor-pointer uppercase shadow-md whitespace-nowrap"
          >
            <ArrowLeft size={13} className="sm:w-3.5 sm:h-3.5 shrink-0" /> Portfolio
          </button>
          <button
            type="button"
            onClick={handleLogoutClick}
            disabled={isLoggingOut}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-5 py-1.5 sm:py-2 rounded-full border-2 border-black bg-[#CCFF00] text-black text-[10px] sm:text-xs font-black hover:bg-white transition-all cursor-pointer uppercase shadow-[2px_2px_0px_#000] sm:shadow-[3px_3px_0px_#000] whitespace-nowrap disabled:opacity-60"
          >
            <LogOut size={13} className="sm:w-3.5 sm:h-3.5 shrink-0" /> {isLoggingOut ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 mt-6 sm:mt-10">
        {/* Title */}
        <div className="flex flex-col mb-8 sm:mb-10">
          <span className="text-xs uppercase tracking-widest text-[#CCFF00] font-black mb-3 block">
            // Client Submissions
          </span>
          <h1
            className="text-[clamp(2.1rem,6.5vw,72px)] font-black leading-[0.88] tracking-tighter text-white uppercase mb-4"
            style={{
              fontFamily: '"Arial Black", Impact, sans-serif',
              textShadow: '1px 1px 0 #001A99, 2px 2px 0 #001A99, 3px 3px 0 #001A99, 4px 4px 0 #001A99, 5px 5px 0 #001A99, 6px 6px 0 #001A99',
            }}
          >
            INQUIRY INBOX
          </h1>
          <p className="text-xs sm:text-sm md:text-base font-bold text-white/80 max-w-xl leading-relaxed">
            Real-time view of all leads submitted through your portfolio contact form.
          </p>
        </div>

        {/* Live In-App Notification Banner */}
        <AnimatePresence>
          {liveAlert && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mb-4 bg-[#CCFF00] text-black border-[3px] border-black rounded-2xl p-3.5 sm:p-4 shadow-[4px_4px_0px_#000] flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl border-2 border-black bg-white flex items-center justify-center shrink-0">
                  <BellRing size={17} className="text-black" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-black leading-tight break-words">{liveAlert.title}</p>
                  {liveAlert.body && (
                    <p className="text-[11px] sm:text-xs font-bold text-black/80 mt-0.5 break-words">
                      {liveAlert.body}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLiveAlert(null)}
                className="px-3 py-1.5 text-[11px] font-black uppercase bg-black text-white rounded-xl cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile / PWA Push Notification Bar */}
        <div className="mb-6 sm:mb-8 bg-white text-black border-[3px] border-black rounded-2xl p-3.5 sm:p-4 shadow-[4px_4px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl border-2 border-black bg-[#CCFF00] flex items-center justify-center shrink-0">
              {pushStatus === 'granted' ? (
                <BellRing size={17} className="text-black" />
              ) : (
                <Bell size={17} className="text-black" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-black leading-tight">
                {pushStatus === 'granted'
                  ? 'PWA Push Alerts Enabled'
                  : 'Get Mobile Push Alerts for New Leads'}
              </p>
              <p className="text-[11px] font-bold text-black/65 mt-0.5 break-words">
                {pushFeedback ||
                  (pushStatus === 'granted'
                    ? 'Tap Refresh Token anytime to re-sync this device.'
                    : 'Allow notifications on this installed PWA device to receive instant lead alerts.')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {pushStatus === 'granted' && (
              <button
                type="button"
                onClick={handleTestNotification}
                className="px-3.5 py-2 text-[11px] sm:text-xs font-black uppercase bg-white hover:bg-[#F8F9FA] text-black border-2 border-black rounded-xl shadow-[2px_2px_0px_#000] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                Test Alert
              </button>
            )}
            <button
              type="button"
              onClick={handleEnablePush}
              disabled={pushLoading || pushStatus === 'unsupported'}
              className="px-4 py-2 text-[11px] sm:text-xs font-black uppercase bg-[#CCFF00] hover:bg-black hover:text-white text-black border-2 border-black rounded-xl shadow-[2px_2px_0px_#000] transition-colors cursor-pointer shrink-0 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {pushLoading
                ? 'Enabling...'
                : pushStatus === 'granted'
                  ? 'Refresh Token'
                  : 'Enable Push Alerts'}
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mb-6 sm:mb-8">
          <div className="p-3 sm:p-5 bg-[#CCFF00] text-black border-[2.5px] sm:border-[3px] border-black rounded-xl sm:rounded-2xl shadow-[3px_3px_0px_#000] sm:shadow-[4px_4px_0px_#000] flex flex-col justify-between min-w-0">
            <span className="text-xl sm:text-2xl md:text-3xl font-black leading-none">{stats.total}</span>
            <span className="text-[9px] sm:text-[10px] uppercase tracking-wide sm:tracking-wider font-black text-black/65 mt-1.5 leading-tight break-words">
              Total Inquiries
            </span>
          </div>
          <div className="p-3 sm:p-5 bg-pink-300 text-black border-[2.5px] sm:border-[3px] border-black rounded-xl sm:rounded-2xl shadow-[3px_3px_0px_#000] sm:shadow-[4px_4px_0px_#000] flex flex-col justify-between min-w-0">
            <span className="text-xl sm:text-2xl md:text-3xl font-black leading-none">{stats.website}</span>
            <span className="text-[9px] sm:text-[10px] uppercase tracking-wide sm:tracking-wider font-black text-black/65 mt-1.5 leading-tight break-words">
              Website Projects
            </span>
          </div>
          <div className="p-3 sm:p-5 bg-orange-300 text-black border-[2.5px] sm:border-[3px] border-black rounded-xl sm:rounded-2xl shadow-[3px_3px_0px_#000] sm:shadow-[4px_4px_0px_#000] flex flex-col justify-between min-w-0">
            <span className="text-xl sm:text-2xl md:text-3xl font-black leading-none">{stats.mobileApp}</span>
            <span className="text-[9px] sm:text-[10px] uppercase tracking-wide sm:tracking-wider font-black text-black/65 mt-1.5 leading-tight break-words">
              Mobile App Projects
            </span>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="sticky top-3 z-30 mb-6 sm:mb-8 bg-[#0038FF]/95 backdrop-blur-md border-[3px] border-black rounded-2xl p-3 sm:p-4 shadow-[4px_4px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-wrap gap-2 sm:gap-2.5">
            {SERVICE_FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => handleFilterChange(filter)}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-black uppercase rounded-full border-2 border-black transition-all cursor-pointer shadow-[2px_2px_0px_#000] ${isActive
                    ? 'bg-[#CCFF00] text-black rotate-[-1deg] scale-[1.02]'
                    : 'bg-white text-black hover:bg-[#CCFF00]/40'
                    }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 bg-white border-[3px] border-black rounded-2xl px-3.5 sm:px-4 py-2 sm:py-2.5 text-black shadow-[3px_3px_0px_#000] w-full sm:w-72">
            <Search size={16} className="text-[#0038FF] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search name, email, phone..."
              className="w-full bg-transparent text-xs sm:text-sm font-black text-black placeholder-black/40 focus:outline-none"
            />
          </div>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl border-[3px] border-black bg-red-200 text-black text-xs sm:text-sm font-black shadow-[4px_4px_0px_#000] flex flex-wrap items-center justify-between gap-3">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="px-4 py-1.5 rounded-xl border-2 border-black bg-[#CCFF00] text-black text-xs font-black uppercase shadow-[2px_2px_0px_#000] hover:bg-black hover:text-white transition-colors cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Submissions List */}
        {loading ? (
          <div className="bg-white text-black border-[3px] border-black rounded-[2rem] p-10 text-center font-black text-sm shadow-[6px_6px_0px_#000]">
            Loading submitted inquiries...
          </div>
        ) : filteredInquiries.length === 0 ? (
          <div className="bg-white text-black border-[3px] border-black rounded-[2rem] p-10 text-center shadow-[6px_6px_0px_#000]">
            <p className="text-base sm:text-lg font-black mb-1">No inquiries found</p>
            <p className="text-xs sm:text-sm font-bold text-black/60">
              {inquiries.length === 0
                ? 'Submitted contact form entries will appear here automatically in real time.'
                : 'Try clearing your search or switching the service filter.'}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {paginatedInquiries.map((item, idx) => {
                const isExpanded = Boolean(expandedIds[item.id]);
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.25) }}
                    className="bg-white text-black border-[3px] border-black rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-6 shadow-[5px_5px_0px_#000] flex flex-col gap-4"
                  >
                    <div>
                      {/* Card Top Meta */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="px-3 py-1 text-[10px] font-black uppercase bg-[#CCFF00] text-black border-2 border-black rounded-full">
                          {item.service || 'Website'}
                        </span>
                        <div className="flex items-center gap-2 ml-auto">
                          <span className="text-[11px] font-bold text-black/55">
                            {formatDateTime(item.createdAt)}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleExpand(item.id)}
                            aria-expanded={isExpanded}
                            aria-label={isExpanded ? 'Collapse inquiry details' : 'Expand inquiry details'}
                            className="w-8 h-8 rounded-xl border-2 border-black bg-[#F8F9FA] hover:bg-[#CCFF00] flex items-center justify-center shadow-[2px_2px_0px_#000] transition-colors cursor-pointer shrink-0"
                          >
                            <ChevronDown
                              size={16}
                              className={`text-black transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Name & Budget */}
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="text-lg sm:text-xl font-black text-black break-words">
                          {item.name}
                        </h2>
                        <span className="px-3 py-1 text-xs font-black bg-[#0038FF] text-white border-2 border-black rounded-xl">
                          {formatBudget(item.budget)}
                        </span>
                      </div>

                      {/* Expandable Details */}
                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: 'easeInOut' }}
                            className="overflow-hidden"
                          >
                            <div className="pt-4 mt-3 border-t-2 border-black/10 flex flex-col gap-4">
                              {/* Contact Details */}
                              <div className="flex flex-col gap-1.5 text-xs font-bold text-black/80">
                                <a
                                  href={`mailto:${item.email}`}
                                  className="inline-flex items-center gap-2 hover:text-[#0038FF] transition-colors break-all"
                                >
                                  <Mail size={14} className="text-[#0038FF] shrink-0" />
                                  {item.email}
                                </a>
                                <a
                                  href={`tel:${item.phone}`}
                                  className="inline-flex items-center gap-2 hover:text-[#0038FF] transition-colors"
                                >
                                  <Phone size={14} className="text-[#0038FF] shrink-0" />
                                  {item.phone}
                                </a>
                              </div>

                              {/* Message */}
                              <div className="bg-[#F8F9FA] border-2 border-black/15 rounded-2xl p-3.5 text-xs sm:text-sm font-bold text-black/80 leading-relaxed whitespace-pre-wrap break-words">
                                {item.message}
                              </div>

                              {/* Card Actions */}
                              <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-black/10 pt-4">
                                <button
                                  type="button"
                                  onClick={() => openWhatsAppReply(item)}
                                  className="px-3.5 py-2 text-[11px] font-black uppercase bg-[#25D366] text-black border-2 border-black rounded-xl shadow-[2px_2px_0px_#000] hover:bg-black hover:text-white transition-all cursor-pointer"
                                >
                                  Reply on WhatsApp
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDelete(item.id)}
                                  disabled={deletingId === item.id}
                                  className="flex items-center gap-1.5 px-3 py-2 text-[11px] font-black uppercase bg-red-200 text-black border-2 border-black rounded-xl shadow-[2px_2px_0px_#000] hover:bg-red-500 hover:text-white transition-all cursor-pointer disabled:opacity-50"
                                >
                                  <Trash2 size={13} />
                                  {deletingId === item.id ? 'Deleting...' : 'Delete'}
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {filteredInquiries.length > 10 && (
              <div className="mt-8 bg-white text-black border-[3px] border-black rounded-2xl p-4 sm:p-5 shadow-[4px_4px_0px_#000] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs font-black">
                  <span>
                    Showing {startItem}-{endItem} of {filteredInquiries.length}
                  </span>
                  <label className="inline-flex items-center gap-2 text-black/75">
                    <span>Per page:</span>
                    <select
                      aria-label="Inquiries per page"
                      value={pageSize}
                      onChange={handlePageSizeChange}
                      className="bg-[#F8F9FA] border-2 border-black rounded-xl px-2.5 py-1 text-xs font-black text-black focus:outline-none cursor-pointer"
                    >
                      {PAGE_SIZE_OPTIONS.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePageChange(safePage - 1)}
                    disabled={safePage <= 1}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-black uppercase bg-[#F8F9FA] text-black border-2 border-black rounded-xl shadow-[2px_2px_0px_#000] hover:bg-[#CCFF00] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-[#F8F9FA]"
                  >
                    <ChevronLeft size={14} /> Prev
                  </button>

                  {pageNumbers.map((entry) =>
                    typeof entry === 'string' ? (
                      <span key={entry} className="px-2 text-xs font-black text-black/50 select-none">
                        ...
                      </span>
                    ) : (
                      <button
                        key={entry}
                        type="button"
                        onClick={() => handlePageChange(entry)}
                        aria-current={entry === safePage ? 'page' : undefined}
                        className={`min-w-[34px] px-2.5 py-1.5 text-xs font-black border-2 border-black rounded-xl shadow-[2px_2px_0px_#000] transition-colors cursor-pointer ${entry === safePage
                          ? 'bg-[#CCFF00] text-black'
                          : 'bg-white text-black hover:bg-[#CCFF00]/40'
                          }`}
                      >
                        {entry}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() => handlePageChange(safePage + 1)}
                    disabled={safePage >= totalPages}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-black uppercase bg-[#F8F9FA] text-black border-2 border-black rounded-xl shadow-[2px_2px_0px_#000] hover:bg-[#CCFF00] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-[#F8F9FA]"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
