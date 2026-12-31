import { LoadError } from "../../components/lms/Surface"
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import StudentNavbar from '../../components/StudentNavbar';
import API from '../../services/api';
import {
  Video,
  Radio,
  Play,
  Clock,
  FileText,
  Tv,
  Search,
  BookOpen,
  Film,
  Lock,
  ShieldCheck,
  Users,
  Eye,
  ExternalLink,
  Calendar,
  Layers
} from 'lucide-react';

const extractYoutubeId = (url) => {
  if (!url) return '';
  const cleanUrl = url.trim();
  const regExp = /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?|live)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/i;
  const match = cleanUrl.match(regExp);
  if (match && match[1]) {
    return match[1];
  }
  if (/^[a-zA-Z0-9_-]{11}$/.test(cleanUrl)) {
    return cleanUrl;
  }
  return '';
};

const getClassPlatform = (cls) => cls?.platform || 'youtube';

const getClassDateKey = (cls) => {
  const raw = cls?.scheduledAt || cls?.createdAt;
  if (!raw) return 'unscheduled';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return 'unscheduled';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const formatDateCardParts = (dateKey) => {
  if (!dateKey || dateKey === 'unscheduled') {
    return { monthShort: 'DATE', dayNum: '—', weekday: 'General', fullDate: 'Unscheduled' };
  }
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return {
    monthShort: dt.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    dayNum: String(d).padStart(2, '0'),
    weekday: dt.toLocaleDateString('en-US', { weekday: 'short' }),
    fullDate: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  };
};


const StudentLiveClass = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const requestedId = searchParams.get('id');
  const theaterRef = useRef(null);

  const token = sessionStorage.getItem('token');
  const currentUser = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem('user')) || null;
    } catch {
      return null;
    }
  }, []);

  // Security Verification: Only genuine website-registered students (or instructors) can view videos
  const isRegisteredStudent = Boolean(
    token &&
    token !== 'guest-token' &&
    currentUser &&
    (currentUser.role === 'student' || currentUser.role === 'instructor' || currentUser.role === 'admin')
  );

  // Automatically redirect unauthorized users / guests with direct link to login UI
  useEffect(() => {
    if (!isRegisteredStudent) {
      navigate('/login', {
        replace: true,
        state: {
          from: location.pathname + location.search,
          message: 'Please log in with your registered student account to view class videos.',
        },
      });
    }
  }, [isRegisteredStudent, navigate, location]);

  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [offline, setOffline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryTab, setCategoryTab] = useState('all'); // 'all', 'live', 'recordings'
  const [selectedDateKey, setSelectedDateKey] = useState(null); // null = show all or selected YYYY-MM-DD

  // Fetch classes
  useEffect(() => {
    if (!isRegisteredStudent) return;

    const loadClasses = async () => {
      setLoading(true);
      try {
        const res = await API.get('/live-classes');
        if (Array.isArray(res.data)) {
          setOffline(false);
          setClasses(res.data);
          selectInitial(res.data);
          return;
        }
      } catch (err) {
        if (err.response?.status === 401) {
          navigate('/login', {
            replace: true,
            state: {
              from: location.pathname + location.search,
              message: 'Session expired or unauthorized. Please log in with your registered student account.',
            },
          });
          return;
        }
      } finally {
        setLoading(false);
      }

      setOffline(true);
      const cached = localStorage.getItem('chemone_live_classes');
      const data = cached ? JSON.parse(cached) : [];
      setClasses(data);
      selectInitial(data);
    };

    const selectInitial = (list) => {
      if (!list || list.length === 0) return;
      if (requestedId) {
        const match = list.find((c) => c._id === requestedId || c.videoId === requestedId);
        if (match) {
          setSelectedClass(match);
          return;
        }
      }
      // Prioritize active live class, else first scheduled/recent
      const liveOne = list.find((c) => c.status === 'live');
      const initial = liveOne || list[0];
      setSelectedClass(initial);
      setSelectedDateKey(getClassDateKey(initial));
    };

    loadClasses();
  }, [requestedId, isRegisteredStudent, navigate, location]);

  const activeVideoId = useMemo(() => {
    if (!isRegisteredStudent || !selectedClass) return '';
    if (getClassPlatform(selectedClass) === 'zoom') return '';
    return selectedClass.videoId || extractYoutubeId(selectedClass.youtubeUrl);
  }, [selectedClass, isRegisteredStudent]);
  const isZoomClass = getClassPlatform(selectedClass) === 'zoom';
  const hasPlayableContent = isZoomClass
    ? Boolean(selectedClass?.meetingUrl && selectedClass.status !== 'ended')
    : Boolean(activeVideoId);

  const studentIndexNumber = currentUser?.indexNumber;
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'instructor';

  // Helper to verify if the student has access to a given class
  const checkHasAccess = (cls) => {
    if (!cls || !isRegisteredStudent) return false;
    if (isAdmin) return true;
    if (!cls.isRestricted) return true;
    if (!studentIndexNumber) return false;
    const allowed = Array.isArray(cls.allowedStudents) ? cls.allowedStudents : [];
    return allowed.some(
      (idx) => String(idx).toLowerCase().trim() === String(studentIndexNumber).toLowerCase().trim()
    );
  };

  const selectedHasAccess = useMemo(() => {
    return checkHasAccess(selectedClass);
  }, [selectedClass, studentIndexNumber, isAdmin, isRegisteredStudent]);

  // Helper to get views used by the current student for a given class
  const getViewsUsed = (cls) => {
    if (!cls || !studentIndexNumber) return 0;
    const views = Array.isArray(cls.studentViews) ? cls.studentViews : [];
    const lower = String(studentIndexNumber).toLowerCase().trim();
    const entry = views.find(
      (v) => v.indexNumber && String(v.indexNumber).toLowerCase().trim() === lower
    );
    return entry ? Number(entry.count || 0) : 0;
  };

  const maxViewsPerVideo = selectedClass?.maxViewsPerStudent ?? 3;
  const currentViewsUsed = useMemo(() => {
    if (isAdmin) return 0;
    return getViewsUsed(selectedClass);
  }, [selectedClass, studentIndexNumber, isAdmin]);

  const viewsRemaining = useMemo(() => {
    if (isAdmin) return maxViewsPerVideo;
    return Math.max(0, maxViewsPerVideo - currentViewsUsed);
  }, [maxViewsPerVideo, currentViewsUsed, isAdmin]);

  const isViewLimitReached = useMemo(() => {
    if (isAdmin) return false;
    return currentViewsUsed >= maxViewsPerVideo;
  }, [isAdmin, currentViewsUsed, maxViewsPerVideo]);

  // Record a view for the student when opening an authorized class
  useEffect(() => {
    if (!selectedClass || !selectedClass._id || isAdmin || !studentIndexNumber) return;
    if (!selectedHasAccess) return;
    if (currentViewsUsed >= maxViewsPerVideo) return;

    // Use sessionStorage to prevent multiple view counts within the same browser session
    const sessionKey = `chemone_view_session_${selectedClass._id}_${studentIndexNumber}`;
    const alreadyRecorded = sessionStorage.getItem(sessionKey);

    if (!alreadyRecorded) {
      sessionStorage.setItem(sessionKey, 'true');
      API.post(`/live-classes/${selectedClass._id}/view`, {
        action: 'record',
        indexNumber: studentIndexNumber,
      })
        .then((res) => {
          if (res.data && res.data.viewsUsed !== undefined) {
            const newCount = res.data.viewsUsed;
            setClasses((prevClasses) =>
              prevClasses.map((c) => {
                if (c._id !== selectedClass._id) return c;
                const existing = Array.isArray(c.studentViews) ? [...c.studentViews] : [];
                const lower = String(studentIndexNumber).toLowerCase().trim();
                const idx = existing.findIndex(
                  (v) => v.indexNumber && String(v.indexNumber).toLowerCase().trim() === lower
                );
                if (idx >= 0) {
                  existing[idx] = { ...existing[idx], count: newCount };
                } else {
                  existing.push({ indexNumber: studentIndexNumber, count: newCount });
                }
                return { ...c, studentViews: existing };
              })
            );
            setSelectedClass((prev) => {
              if (!prev || prev._id !== selectedClass._id) return prev;
              const existing = Array.isArray(prev.studentViews) ? [...prev.studentViews] : [];
              const lower = String(studentIndexNumber).toLowerCase().trim();
              const idx = existing.findIndex(
                (v) => v.indexNumber && String(v.indexNumber).toLowerCase().trim() === lower
              );
              if (idx >= 0) {
                existing[idx] = { ...existing[idx], count: newCount };
              } else {
                existing.push({ indexNumber: studentIndexNumber, count: newCount });
              }
              return { ...prev, studentViews: existing };
            });
          }
        })
        .catch((err) => {
          console.error('Error recording video view:', err);
        });
    }
  }, [selectedClass?._id, selectedHasAccess, studentIndexNumber, isAdmin]);

  const liveCount = useMemo(() => classes.filter((c) => c.status === 'live').length, [classes]);
  const upcomingCount = useMemo(() => classes.filter((c) => c.status === 'scheduled').length, [classes]);
  const recordingCount = useMemo(() => classes.filter((c) => c.status === 'ended').length, [classes]);

  const filteredClasses = useMemo(() => {
    return classes.filter((cls) => {
      const matchesSearch =
        cls.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cls.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cls.batch?.toLowerCase().includes(searchQuery.toLowerCase());

      if (categoryTab === 'live') {
        return matchesSearch && (cls.status === 'live' || cls.status === 'scheduled');
      }
      if (categoryTab === 'recordings') {
        return matchesSearch && cls.status === 'ended';
      }
      return matchesSearch;
    });
  }, [classes, searchQuery, categoryTab]);

  // Group filtered classes by date (newest first) for the Date Cards UI
  const dateGroups = useMemo(() => {
    const map = new Map();
    for (const cls of filteredClasses) {
      const key = getClassDateKey(cls);
      if (!map.has(key)) {
        map.set(key, {
          dateKey: key,
          ...formatDateCardParts(key),
          items: [],
          liveCount: 0,
          recordingCount: 0,
          upcomingCount: 0,
        });
      }
      const group = map.get(key);
      group.items.push(cls);
      if (cls.status === 'live') group.liveCount += 1;
      else if (cls.status === 'ended') group.recordingCount += 1;
      else group.upcomingCount += 1;
    }

    return Array.from(map.values()).sort((a, b) => {
      if (a.dateKey === 'unscheduled') return 1;
      if (b.dateKey === 'unscheduled') return -1;
      return b.dateKey.localeCompare(a.dateKey);
    });
  }, [filteredClasses]);

  // Ensure selectedDateKey stays valid when filters change
  useEffect(() => {
    if (selectedDateKey && dateGroups.length > 0 && !dateGroups.some((g) => g.dateKey === selectedDateKey)) {
      setSelectedDateKey(dateGroups[0].dateKey);
    }
  }, [dateGroups, selectedDateKey]);

  const displayedClasses = useMemo(() => {
    if (!selectedDateKey) return filteredClasses;
    return filteredClasses.filter((cls) => getClassDateKey(cls) === selectedDateKey);
  }, [filteredClasses, selectedDateKey]);

  if (!isRegisteredStudent) {
    return (
      <div className="lm-page min-h-screen bg-ink flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 border-2 border-acid border-t-transparent rounded-full animate-spin mb-4" />
        <p className="font-mono text-sm text-slate-300">Redirecting to login...</p>
        <p className="font-mono text-xs text-slate-500 mt-1">Website registered student access required.</p>
      </div>
    );
  }

  if (offline && !classes.length) return <div><StudentNavbar/><main className="mx-auto max-w-3xl p-6">
    <LoadError message="Unable to refresh classes. No saved classes are available." retry={() => window.location.reload()}/>
  </main></div>

  return (
    <div className="lm-page min-h-screen bg-ink text-slate-100 pb-16 sm:pb-20">
      <StudentNavbar />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        {offline && <div className="mb-4"><LoadError message="Unable to refresh classes. Only cached classes can be shown." retry={() => window.location.reload()}/></div>}
        {/* Top Breadcrumb / Title & Quick Stats */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-mono font-bold tracking-wider bg-red-500/20 text-red-400 border border-red-500/30">
                <Radio className="w-3 h-3 mr-1 animate-pulse" />
                Live classes
              </span>
              <span className="text-[11px] sm:text-xs font-mono text-slate-400">ChemBridge Studio</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-bold tracking-wide text-white">
              Chemistry <span className="text-acid">Live Class & Recordings</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Quick Stats Badges */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() => setCategoryTab('live')}
                className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-xl border text-xs font-mono transition-all flex items-center justify-center gap-1.5 ${categoryTab === 'live'
                    ? 'bg-red-500/20 border-red-500/40 text-red-300'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
              >
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                <span>Live: {liveCount}</span>
              </button>

              <button
                onClick={() => setCategoryTab('recordings')}
                className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-xl border text-xs font-mono transition-all flex items-center justify-center gap-1.5 ${categoryTab === 'recordings'
                    ? 'bg-purple-500/20 border-purple-500/40 text-purple-300'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
              >
                <Film className="w-3.5 h-3.5 text-purple-400" />
                <span>Recordings: {recordingCount}</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── DATE-BASED TILE CARDS (TOP OF UI) ──────────────────── */}
        {dateGroups.length > 0 && (
          <div className="mb-6 sm:mb-8 bg-surface border border-white/10 rounded-2xl p-4 sm:p-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                <Calendar className="w-4 h-4 text-acid" />
                <span className="font-semibold uppercase tracking-wider">Select Class Date</span>
                <span className="text-slate-500">({dateGroups.length} days)</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDateKey(null)}
                className={`px-3 py-1 rounded-full text-[11px] font-mono border transition-all ${
                  selectedDateKey === null
                    ? 'bg-acid text-black font-bold border-acid'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/25 hover:text-white'
                }`}
              >
                All Dates ({filteredClasses.length})
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-3">
              {dateGroups.map((group) => {
                const isActive = selectedDateKey === group.dateKey;
                const hasLive = group.liveCount > 0;
                return (
                  <button
                    key={group.dateKey}
                    type="button"
                    onClick={() => {
                      setSelectedDateKey(group.dateKey);
                      if (group.items.length > 0) {
                        const liveItem = group.items.find((i) => i.status === 'live');
                        setSelectedClass(liveItem || group.items[0]);
                      }
                    }}
                    className={`group relative flex flex-col items-center justify-center text-center rounded-2xl p-4 border transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-b from-acid/15 to-purple-500/10 border-acid shadow-sm -translate-y-0.5'
                        : hasLive
                          ? 'bg-red-500/[0.06] border-red-500/40 hover:border-red-400 hover:-translate-y-0.5'
                          : 'bg-ink/80 border-white/10 hover:border-purple-400/50 hover:bg-white/[0.04] hover:-translate-y-0.5'
                    }`}
                  >
                    {hasLive && (
                      <span className="absolute top-2.5 right-2.5 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                      </span>
                    )}

                    {/* Centered Calendar Icon Tile */}
                    <div
                      className={`w-14 h-14 rounded-2xl border flex flex-col items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-105 ${
                        isActive
                          ? 'bg-acid text-black border-acid shadow-lg shadow-acid/20'
                          : hasLive
                            ? 'bg-red-500/15 text-red-300 border-red-500/30'
                            : 'bg-white/[0.06] text-white border-white/10 group-hover:border-purple-400/40'
                      }`}
                    >
                      <span
                        className={`text-[10px] font-mono font-bold tracking-widest leading-none ${
                          isActive ? 'text-black/75' : 'text-purple-300'
                        }`}
                      >
                        {group.monthShort}
                      </span>
                      <span className="text-xl font-extrabold font-grotesk leading-tight mt-0.5">
                        {group.dayNum}
                      </span>
                    </div>

                    {/* Date Label */}
                    <span className="text-xs font-bold font-grotesk text-white leading-snug">
                      {group.fullDate}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400 mt-0.5">
                      {group.weekday}
                    </span>

                    {/* Session Count Pill */}
                    <span
                      className={`mt-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
                        isActive
                          ? 'bg-acid/20 text-acid border-acid/40'
                          : 'bg-white/5 text-slate-300 border-white/10'
                      }`}
                    >
                      <Film className="w-2.5 h-2.5" />
                      {group.items.length} {group.items.length === 1 ? 'Session' : 'Sessions'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── THEATER VIEW ────────────────────────────────────────── */}
        <div ref={theaterRef} className="scroll-mt-20 mb-6 sm:mb-10 p-3 sm:p-6 rounded-2xl sm:rounded-3xl bg-ink/40 border border-white/5 backdrop-blur-xs">
          {/* Main Video & Details */}
          <div>
            {/* Player Container - Pure Black & Isolated Above Background Video (zIndex: 9999) */}
            <div
              className="aspect-video min-h-[220px] sm:min-h-0 w-full rounded-xl sm:rounded-2xl overflow-hidden bg-black border-2 border-acid/40 shadow-sm relative flex items-center justify-center"
              style={{ zIndex: 9999 }}
            >
              {loading && !selectedClass ? (
                <div className="flex flex-col items-center justify-center h-full w-full text-center p-4 sm:p-8 bg-black">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-acid border-t-transparent rounded-full animate-spin mb-3" />
                  <p className="text-xs font-mono text-slate-400">Loading stream theater...</p>
                </div>
              ) : selectedClass && !selectedHasAccess ? (
                <div className="flex flex-col items-center justify-center h-full w-full text-center p-3 sm:p-8 bg-black border border-amber-500/20 overflow-y-auto">
                  <div className="w-10 h-10 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-2 sm:mb-4 shadow-xl shadow-amber-500/10 flex-shrink-0">
                    <Lock className="w-5 h-5 sm:w-8 sm:h-8" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-1.5 sm:mb-2">
                    <Lock className="w-3 h-3" /> Access Limit Active
                  </span>
                  <h3 className="text-base sm:text-2xl font-bold font-grotesk text-white mb-1 sm:mb-2 max-w-md">
                    Restricted Access Lecture
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 font-grotesk max-w-md mb-2 sm:mb-4 leading-relaxed">
                    {studentIndexNumber ? (
                      <>
                        Your student index number <span className="font-mono text-amber-300 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">{studentIndexNumber}</span> has not been authorized to stream this session.
                      </>
                    ) : (
                      <>
                        This class is restricted to specific enrolled students. Please log in with your student index number to verify access.
                      </>
                    )}
                  </p>
                  <div className="p-2 sm:p-3 rounded-xl bg-white/5 border border-white/5 text-[10px] sm:text-xs font-mono text-slate-400 max-w-sm">
                    Only selected student index numbers can view this video. Please contact the administrator to request access.
                  </div>
                </div>
              ) : isViewLimitReached && hasPlayableContent ? (
                <div className="flex flex-col items-center justify-center h-full w-full text-center p-3 sm:p-8 bg-black border border-red-500/20 overflow-y-auto">
                  <div className="w-10 h-10 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mb-2 sm:mb-4 shadow-xl shadow-red-500/10 flex-shrink-0">
                    <Eye className="w-5 h-5 sm:w-8 sm:h-8" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase bg-red-500/20 text-red-300 border border-red-500/30 mb-1.5 sm:mb-2">
                    <Eye className="w-3 h-3" /> View Limit Reached
                  </span>
                  <h3 className="text-base sm:text-2xl font-bold font-grotesk text-white mb-1 sm:mb-2 max-w-md">
                    Maximum Views Exhausted
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 font-grotesk max-w-md mb-2 sm:mb-4 leading-relaxed">
                    You have used all <span className="font-mono text-red-300 font-bold bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">{maxViewsPerVideo}</span> allowed views for this video lecture.
                    {studentIndexNumber && (
                      <> Student: <span className="font-mono text-slate-300 font-bold">{studentIndexNumber}</span></>
                    )}
                  </p>
                  <div className="p-2 sm:p-3 rounded-xl bg-white/5 border border-white/5 text-[10px] sm:text-xs font-mono text-slate-400 max-w-sm">
                    Each student is limited to {maxViewsPerVideo} views per video. Please contact your instructor if you need additional access.
                  </div>
                </div>
              ) : isZoomClass && selectedClass?.meetingUrl ? (
                <div className="flex flex-col items-center justify-center h-full w-full text-center p-5 sm:p-8 bg-gradient-to-br from-slate-950 to-black">
                  <Video className="w-12 h-12 sm:w-16 sm:h-16 text-blue-400 mb-3" />
                  <p className="text-base sm:text-lg font-bold text-white mb-2">
                    {selectedClass.status === 'ended' ? 'Zoom session ended' : 'Join the live Zoom class'}
                  </p>
                  {selectedClass.status !== 'ended' ? (
                    <>
                      <p className="text-xs sm:text-sm text-slate-400 mb-4 max-w-md">
                        The meeting opens in Zoom or your browser. You may need to sign in or wait for the host to admit you.
                      </p>
                      <a
                        href={selectedClass.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm font-mono hover:bg-blue-500 transition-colors"
                      >
                        Join Zoom Meeting <ExternalLink className="w-4 h-4" />
                      </a>
                    </>
                  ) : (
                    <p className="text-xs sm:text-sm text-slate-400">
                      This Zoom session has ended. A replay will be available here if one is published.
                    </p>
                  )}
                </div>
              ) : activeVideoId ? (
                <iframe
                  className="w-full h-full bg-black"
                  style={{ background: '#000' }}
                  src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1&rel=0&modestbranding=1`}
                  title={selectedClass?.title || 'Chemistry Live Class'}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full w-full text-center p-4 sm:p-8 bg-black">
                  <Tv className="w-10 h-10 sm:w-16 sm:h-16 text-slate-600 mb-2 sm:mb-3" />
                  <p className="text-base sm:text-lg font-bold text-white mb-1">No Broadcast Selected</p>
                  <p className="text-xs font-mono text-slate-400">
                    Select a class from the list below to begin watching.
                  </p>
                </div>
              )}
            </div>

            {/* Video Meta Info */}
            {selectedClass && (
              <div className="mt-4 sm:mt-5 p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-surface border border-white/10 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    {selectedClass.status === 'live' ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase bg-red-600 text-white shadow-lg shadow-red-500/20">
                        <span className="w-2 h-2 rounded-full bg-white animate-ping mr-1.5" />
                        LIVE NOW
                      </span>
                    ) : selectedClass.status === 'scheduled' ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-mono font-semibold tracking-wider uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        <Clock className="w-3 h-3 mr-1" />
                        UPCOMING
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase bg-purple-600/20 text-purple-300 border border-purple-500/30">
                        <Film className="w-3.5 h-3.5 mr-1 text-purple-400" />
                        RECORDED REPLAY
                      </span>
                    )}

                    <span className="px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-mono bg-white/5 text-slate-300 border border-white/10">
                      Batch: {selectedClass.batch}
                    </span>
                    {isZoomClass && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-mono font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/30">
                        ZOOM MEETING
                      </span>
                    )}

                    {selectedClass.isRestricted ? (
                      selectedHasAccess ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-mono font-semibold tracking-wider uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                          Access Granted {studentIndexNumber ? `(${studentIndexNumber})` : ''}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-mono font-semibold tracking-wider uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          <Lock className="w-3.5 h-3.5 mr-1" />
                          Restricted Access
                        </span>
                      )
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-mono text-slate-300 bg-white/5 border border-white/10">
                        <Users className="w-3.5 h-3.5 mr-1 text-slate-400" />
                        All Registered Students
                      </span>
                    )}

                    {/* View Count Badge */}
                    {!isAdmin && studentIndexNumber && selectedHasAccess && (
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-mono font-semibold tracking-wider uppercase border ${
                        isViewLimitReached
                          ? 'bg-red-500/20 text-red-300 border-red-500/30'
                          : viewsRemaining === 1
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : 'bg-sky-500/20 text-sky-300 border-sky-500/30'
                      }`}>
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        Views: {currentViewsUsed}/{maxViewsPerVideo}
                      </span>
                    )}
                  </div>

                  {selectedHasAccess && selectedClass.materialsUrl && (
                    <a
                      href={selectedClass.materialsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-xl bg-acid text-black font-semibold text-xs font-mono hover:bg-acid/90 transition-all shadow-md shadow-acid/20 w-full sm:w-auto mt-2 sm:mt-0"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Download Handout PDF
                    </a>
                  )}
                </div>

                <h2 className="text-lg sm:text-2xl font-bold font-grotesk text-white mb-2 sm:mb-3 break-words">
                  {selectedClass.title}
                </h2>

                {selectedClass.description && (
                  <p className="text-xs sm:text-sm text-slate-300 font-grotesk leading-relaxed mb-3 sm:mb-4 bg-white/[0.02] p-3 sm:p-4 rounded-xl border border-white/5 break-words">
                    {selectedClass.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4 text-xs font-mono text-slate-400 pt-3 border-t border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">Mode:</span>
                    <span className={selectedClass.status === 'ended' ? 'text-purple-400 font-semibold' : 'text-acid font-semibold'}>
                      {isZoomClass
                        ? selectedClass.status === 'ended' ? 'Zoom Meeting (Ended)' : 'Interactive Zoom Meeting'
                        : selectedClass.status === 'ended' ? 'On-Demand Lecture Recording' : 'Interactive Broadcast'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── ALL SESSIONS & REPLAYS ──────────────────────────────── */}
        <div className="bg-surface border border-white/10 rounded-xl sm:rounded-2xl p-4 sm:p-8 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-5 mb-5 sm:mb-6 border-b border-white/10">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-bold tracking-wide text-white">
                Live Broadcasts & Lecture Recordings ({filteredClasses.length})
              </h2>
              <p className="text-xs font-mono text-slate-400">
                Join active live chemistry broadcasts or rewatch past recordings
              </p>
            </div>

            {/* Category tabs & Search Toolbar */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto max-w-full">
              <div className="lm-class-filter flex items-center gap-1 p-1 rounded-xl bg-ink border border-white/10 text-xs font-mono w-full sm:w-auto" role="group" aria-label="Class category">
                <button
                  aria-pressed={categoryTab === 'all'}
                  onClick={() => setCategoryTab('all')}
                  className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg transition-all text-center whitespace-nowrap ${categoryTab === 'all'
                      ? 'bg-acid text-black font-bold'
                      : 'text-slate-400 hover:text-white'
                    }`}
                >
                  All ({classes.length})
                </button>
                <button
                  aria-pressed={categoryTab === 'live'}
                  onClick={() => setCategoryTab('live')}
                  className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 whitespace-nowrap ${categoryTab === 'live'
                      ? 'bg-red-600 text-white font-bold'
                      : 'text-slate-400 hover:text-white'
                    }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
                  Live ({liveCount + upcomingCount})
                </button>
                <button
                  aria-pressed={categoryTab === 'recordings'}
                  onClick={() => setCategoryTab('recordings')}
                  className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 whitespace-nowrap ${categoryTab === 'recordings'
                      ? 'bg-purple-600 text-white font-bold'
                      : 'text-slate-400 hover:text-white'
                    }`}
                >
                  <Film className="w-3 h-3" />
                  Recordings ({recordingCount})
                </button>
              </div>

              <div className="relative w-full sm:w-64 sm:flex-none">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  aria-label="Search sessions" placeholder="Search sessions…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-ink border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-acid"
                />
              </div>
            </div>
          </div>

          {selectedDateKey && (
            <div className="flex items-center justify-between gap-2 mb-4 px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-200">
                <Layers className="w-4 h-4 text-purple-400" />
                <span>
                  Showing recordings for{' '}
                  <strong className="text-acid">{formatDateCardParts(selectedDateKey).fullDate}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDateKey(null)}
                className="text-[11px] font-mono text-slate-400 hover:text-white underline"
              >
                Show all dates
              </button>
            </div>
          )}

          {loading ? <div className="lm-skeleton" role="status" aria-label="Loading sessions"/> : displayedClasses.length === 0 ? (
            <div className="py-12 sm:py-16 text-center text-slate-500 bg-white/[0.02] rounded-xl border border-dashed border-white/10 p-4">
              <Video className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 text-slate-600" />
              <p className="text-base font-semibold text-slate-300">{classes.length ? 'No matching sessions' : 'No sessions yet'}</p>
              <p className="text-xs font-mono text-slate-500 mt-1">
                {classes.length ? 'Try a different date or category.' : 'Classes and recordings will appear here when available.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {displayedClasses.map((cls) => {
                const isZoom = getClassPlatform(cls) === 'zoom';
                const vid = isZoom ? '' : cls.videoId || extractYoutubeId(cls.youtubeUrl);
                const isSelected = selectedClass?._id === cls._id;
                const isLive = cls.status === 'live';
                const isRecording = cls.status === 'ended';
                const hasCardAccess = checkHasAccess(cls);

                return (
                  <div
                    key={cls._id}
                    onClick={() => {
                      setSelectedClass(cls);
                      if (theaterRef.current) {
                        theaterRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      } else {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className={`rounded-2xl border transition-all duration-300 overflow-hidden cursor-pointer group flex flex-col justify-between ${isSelected
                        ? isRecording
                          ? 'border-purple-500 shadow-lg shadow-purple-500/20 bg-slate-900/80 ring-1 ring-purple-500'
                          : 'border-acid shadow-lg shadow-acid/10 bg-slate-900/80 ring-1 ring-acid'
                        : isLive
                          ? 'border-red-500/50 bg-ink hover:border-red-500'
                          : isRecording
                            ? 'border-white/10 bg-ink hover:border-purple-500/30 hover:shadow-xl'
                            : 'border-white/10 bg-ink hover:border-white/20 hover:shadow-xl'
                      }`}
                  >
                    <div>
                      {/* Thumbnail */}
                      <div className="aspect-video w-full bg-black relative overflow-hidden">
                        {vid ? (
                          <img
                            src={`https://img.youtube.com/vi/${vid}/hqdefault.jpg`}
                            alt={cls.title}
                            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${!hasCardAccess ? 'opacity-40 grayscale' : ''
                              }`}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-600 bg-slate-900">
                            {isRecording ? <Film className="w-10 h-10" /> : <Video className="w-10 h-10" />}
                          </div>
                        )}

                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 max-w-[65%]">
                          {isLive ? (
                            <span className="px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-mono font-bold tracking-wider uppercase bg-red-600 text-white shadow-lg flex items-center gap-1.5 whitespace-nowrap">
                              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                              LIVE
                            </span>
                          ) : cls.status === 'scheduled' ? (
                            <span className="px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-mono font-semibold tracking-wider uppercase bg-amber-500 text-black shadow-lg whitespace-nowrap">
                              UPCOMING
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-mono font-bold tracking-wider uppercase bg-purple-600/90 text-white shadow-lg flex items-center gap-1 whitespace-nowrap">
                              <Film className="w-3 h-3" />
                              RECORDING
                            </span>
                          )}
                        </div>

                        {/* Top-Right Access Indicator */}
                        <div className="absolute top-2.5 right-2.5">
                          {cls.isRestricted ? (
                            hasCardAccess ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-600/90 text-white shadow-lg flex items-center gap-1 backdrop-blur-xs whitespace-nowrap">
                                <ShieldCheck className="w-3 h-3" /> ACCESS
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-600/90 text-white shadow-lg flex items-center gap-1 backdrop-blur-xs whitespace-nowrap">
                                <Lock className="w-3 h-3" /> LOCKED
                              </span>
                            )
                          ) : null}
                        </div>

                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-2 font-mono text-xs font-semibold backdrop-blur-xs">
                          {hasCardAccess ? (
                            <>
                              <Play className="w-6 h-6 fill-white" />
                              {isZoom ? 'Join Zoom' : isRecording ? 'Play Recording' : 'Play Stream'}
                            </>
                          ) : (
                            <>
                              <Lock className="w-5 h-5 text-amber-400" />
                              <span className="text-amber-300">Restricted Access</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Details */}
                      <div className="p-3.5 sm:p-4">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2">
                          <span className={`text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded border ${isRecording
                              ? 'bg-purple-500/10 text-purple-300 border-purple-500/20'
                              : 'bg-white/5 text-slate-400 border-white/10'
                            }`}>
                            Batch: {cls.batch}
                          </span>
                          {isZoom && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">
                              ZOOM
                            </span>
                          )}

                          {cls.isRestricted ? (
                            hasCardAccess ? (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 flex items-center gap-1">
                                <ShieldCheck className="w-2.5 h-2.5" /> Access Granted
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 flex items-center gap-1 font-semibold">
                                <Lock className="w-2.5 h-2.5" /> Restricted Access
                              </span>
                            )
                          ) : (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/10 flex items-center gap-1">
                              <Users className="w-2.5 h-2.5" /> All Students
                            </span>
                          )}
                        </div>

                        <h3 className={`font-bold text-white font-grotesk text-sm line-clamp-2 mb-2 transition-colors break-words ${isRecording ? 'group-hover:text-purple-300' : 'group-hover:text-acid'
                          }`}>
                          {cls.title}
                        </h3>

                        {cls.description && (
                          <p className="text-xs text-slate-400 font-grotesk line-clamp-2 break-words">
                            {cls.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="p-3 bg-white/[0.02] border-t border-white/5 flex items-center justify-between text-xs font-mono text-slate-400">
                      <span className={`flex items-center gap-1 font-semibold ${!hasCardAccess ? 'text-amber-400' : isRecording ? 'text-purple-400' : 'text-acid'
                        }`}>
                        {hasCardAccess ? (
                          <>
                            {isZoom ? <ExternalLink className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                            {isZoom ? 'Join Zoom' : isRecording ? 'Watch Recording' : 'Watch Now'}
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3 text-amber-400" /> Access Locked
                          </>
                        )}
                      </span>
                      {hasCardAccess && cls.materialsUrl && (
                        <span className="flex items-center gap-1 text-slate-400">
                          <BookOpen className="w-3 h-3" /> Handout
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default StudentLiveClass;
