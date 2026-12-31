import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Clock,
  BookOpen,
  Award,
  GraduationCap,
  X,
  ZoomIn,
  Phone,
  UserCheck,
  Share2,
  LogIn,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Sparkles,
  Lightbulb,
  FileText,
  CalendarCheck,
  Layers,
} from 'lucide-react';
import ChemAtomCanvas from '../components/ChemAtomCanvas';

/* ---------- Brand icons ---------- */
const FacebookIcon = ({ className }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.891h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
  </svg>
);

const YoutubeIcon = ({ className }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const WhatsappIcon = ({ className }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
  </svg>
);

/* ---------- Scroll reveal helper ---------- */
const Reveal = ({ children, delay = 0, className = '' }) => {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
    >
      {children}
    </div>
  );
};

/* ---------- Section heading ---------- */
const SectionHeading = ({ eyebrow, title, icon: Icon }) => (
  <div className="mb-10 md:mb-14">
    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-300 backdrop-blur">
      {Icon && <Icon className="h-3.5 w-3.5" />}
      {eyebrow}
    </div>
    <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
      {title}
    </h2>
  </div>
);

const Welcome = () => {
  const [isImageOpen, setIsImageOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close modal with Escape + lock body scroll
  useEffect(() => {
    if (!isImageOpen) return;
    const onKey = (e) => e.key === 'Escape' && setIsImageOpen(false);
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [isImageOpen]);

  const classSchedules = [
    {
      batch: '2029 Theory',
      location: 'Jayamaga - Tangalle',
      day: 'Monday',
      time: '8:30 AM - 11:30 PM',
      status: 'Ongoing',
      glow: 'from-amber-400 to-orange-600',
      chip: 'text-amber-300 bg-amber-400/10 border-amber-400/20',
    },
    {
      batch: '2029 Theory',
      location: 'New Samadhi - Middeniya',
      day: 'Monday',
      time: '1:00 PM - 4:00 PM',
      status: 'Ongoing',
      glow: 'from-amber-400 to-orange-600',
      chip: 'text-amber-300 bg-amber-400/10 border-amber-400/20',
    },
    {
      batch: '2029 Theory',
      location: 'Sarasawi - Walasmulla',
      day: 'Sunday',
      time: '1:00 PM - 4:00 PM',
      status: 'Ongoing',
      glow: 'from-amber-400 to-orange-600',
      chip: 'text-amber-300 bg-amber-400/10 border-amber-400/20',
    },
    {
      batch: '2028 Theory',
      location: 'New Samadhi - Middeniya',
      day: 'Tuesday',
      time: '8:30 AM - 11.30 AM',
      status: 'Ongoing',
      glow: 'from-green-400 to-emerald-600',
      chip: 'text-emerald-300 bg-emerald-400/10 border-emerald-400/20',
    },
    {
      batch: '2028 Theory',
      location: 'Sarasawi - Walasmulla',
      day: 'Sunday',
      time: '8:30 AM - 11:30 AM',
      status: 'Ongoing',
      glow: 'from-green-400 to-emerald-600',
      chip: 'text-emerald-300 bg-emerald-400/10 border-emerald-400/20',
    },
    {
      batch: '2027 Paper',
      location: 'New Samadhi - Middeniya Sarasawi - Walasmulla',
      day: 'Thursday',
      time: '8:30 AM - 4:00 PM',
      status: 'Ongoing',
      glow: 'from-sky-400 to-blue-600',
      chip: 'text-sky-300 bg-sky-400/10 border-sky-400/20',
    },
    {
      batch: '2027 Revision',
      location: 'Jayamaga - Tangalle',
      day: 'Friday',
      time: '7:30 AM - 5:00 PM',
      status: 'Ongoing',
      glow: 'from-sky-400 to-blue-600',
      chip: 'text-sky-300 bg-sky-400/10 border-sky-400/20',
    },
    
    
  ];

  const learningProcess = [
    {
      step: '01',
      title: 'නිවැරදි සිද්ධාන්ත අවබෝධය',
      description:
        'උසස් පෙළ රසායන විද්‍යා විෂය නිර්දේශය සම්පූර්ණයෙන් ආවරණය වන පරිදි, සංකීර්ණ සංකල්ප සරලව හා තර්කානුකූලව අවබෝධ කරවීම.',
      Icon: BookOpen,
      accent: 'from-sky-400 to-indigo-500',
      ring: 'group-hover:border-sky-400/40',
      activeBorder: 'border-sky-400/50 bg-sky-500/[0.08] shadow-sky-500/15',
    },
    {
      step: '02',
      title: 'ප්‍රායෝගික ඉගෙනුම් ක්‍රමවේද',
      description:
        'විෂය කරුණු දිගුකාලීනව මතකයේ රඳවා ගැනීමට සතිපතා Spot Tests, Worksheets සහ අන්තර්ක්‍රියාකාරී ක්‍රියාකාරකම් සිදුකිරීම.',
      Icon: Lightbulb,
      accent: 'from-amber-400 to-orange-500',
      ring: 'group-hover:border-amber-400/40',
      activeBorder: 'border-amber-400/50 bg-amber-500/[0.08] shadow-amber-500/15',
    },
    {
      step: '03',
      title: 'විභාග ඉලක්කගත ප්‍රශ්න පත්‍ර',
      description:
        'පසුගිය විභාග ප්‍රශ්න සහ සුවිශේෂී ආදර්ශ ප්‍රශ්න පත්‍ර හරහා සිසුන්ගේ ගැටලු විසඳීමේ වේගය හා විශ්වාසය ගොඩනැංවීම.',
      Icon: FileText,
      accent: 'from-violet-400 to-fuchsia-500',
      ring: 'group-hover:border-violet-400/40',
      activeBorder: 'border-violet-400/50 bg-violet-500/[0.08] shadow-violet-500/15',
    },
    {
      step: '04',
      title: 'ක්‍රමානුකූල කාල කළමනාකරණය',
      description:
        'පන්ති කාලය තුළම ප්‍රධාන විෂය කරුණු තහවුරු කරමින්, නියමිත කාල රාමුවකට අනුව පූර්ණ පුනරීක්ෂණය සඳහා සිසුන් මෙහෙයවීම.',
      Icon: CalendarCheck,
      accent: 'from-emerald-400 to-teal-500',
      ring: 'group-hover:border-emerald-400/40',
      activeBorder: 'border-emerald-400/50 bg-emerald-500/[0.08] shadow-emerald-500/15',
    },
    {
      step: '05',
      title: "විශිෂ්ට 'A' සාමාර්ථ ප්‍රතිඵල",
      description:
        'සෑම සිසුවෙකුගේම ප්‍රගතිය අඛණ්ඩව අධීක්ෂණය කරමින් උසස් පෙළ විභාගයේ ඉහළම ප්‍රතිඵලය කරා නිවැරදිව මඟපෙන්වීම.',
      Icon: Award,
      accent: 'from-rose-400 to-amber-500',
      ring: 'group-hover:border-rose-400/40',
      activeBorder: 'border-rose-400/50 bg-rose-500/[0.08] shadow-rose-500/15',
    },
  ];

  const socials = [
    {
      name: 'Facebook',
      href: 'https://www.facebook.com/share/17meyztP1B/',
      Icon: FacebookIcon,
      hover: 'hover:bg-blue-600/90 hover:border-blue-400/60',
    },
    {
      name: 'YouTube',
      href: 'https://youtube.com/@ashanumayanga-l2e?si=1RnEGRMWwJV6IZ2z',
      Icon: YoutubeIcon,
      hover: 'hover:bg-red-600/90 hover:border-red-400/60',
    },
    {
      name: 'WhatsApp',
      href: 'https://whatsapp.com/channel/0029Vb8PUqSAYlUFmtarZD3T',
      Icon: WhatsappIcon,
      hover: 'hover:bg-emerald-600/90 hover:border-emerald-400/60',
    },
  ];

  const scrollTo = (id) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#070914] font-sans text-white antialiased selection:bg-indigo-500/40">
      {/* Local keyframes */}
      <style>{`
        @keyframes cb-float { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(30px,-40px,0) scale(1.1); } }
        @keyframes cb-float2 { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(-40px,30px,0) scale(1.15); } }
        @keyframes cb-shine { 0% { transform: translateX(-120%) skewX(-20deg); } 100% { transform: translateX(220%) skewX(-20deg); } }
        @keyframes cb-fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes cb-pop { from { opacity: 0; transform: scale(.94); } to { opacity: 1; transform: scale(1); } }
        .cb-grain { background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.5'/></svg>"); }
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
      `}</style>

      {/* Ambient aurora background */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <div
          className="absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-indigo-600/25 blur-[120px]"
          style={{ animation: 'cb-float 18s ease-in-out infinite' }}
        />
        <div
          className="absolute -right-40 top-1/3 h-[30rem] w-[30rem] rounded-full bg-fuchsia-600/15 blur-[120px]"
          style={{ animation: 'cb-float2 22s ease-in-out infinite' }}
        />
        <div
          className="absolute -bottom-40 left-1/4 h-[28rem] w-[28rem] rounded-full bg-cyan-500/10 blur-[120px]"
          style={{ animation: 'cb-float 26s ease-in-out infinite' }}
        />
        <div className="cb-grain absolute inset-0 opacity-[0.04] mix-blend-overlay" />
      </div>

      {/* Floating navbar */}
      <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 md:pt-5">
        <nav
          className={`flex w-full max-w-5xl items-center justify-between rounded-full border px-3 py-2 pl-4 transition-all duration-500 md:px-4 md:pl-5 ${
            scrolled
              ? 'border-indigo-400/20 bg-slate-950/50 backdrop-blur-xl shadow-[0_12px_40px_-10px_rgba(99,102,241,0.35)]'
              : 'border-transparent bg-transparent shadow-none'
          }`}
        >
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 text-left"
            aria-label="ChemBridge home"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-lg shadow-indigo-500/20 ring-1 ring-white/20">
              <img
                src="/logo1.png"
                alt="ChemBridge Logo"
                className="h-full w-full object-contain mix-blend-multiply"
              />
            </span>
            <span className="text-base font-bold tracking-tight md:text-lg">
              Chem<span className="text-indigo-300">Bridge</span>
            </span>
          </button>

          <div className="hidden items-center gap-1 text-sm font-medium text-slate-300 md:flex">
            {[
              ['About', 'about'],
              ['Process', 'process'],
              ['Results', 'results'],
              ['Classes', 'classes'],
              ['Contact', 'contact'],
            ].map(([label, id]) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className="rounded-full px-4 py-2 transition-colors hover:bg-white/10 hover:text-white"
              >
                {label}
              </button>
            ))}
          </div>

          <button
            onClick={() => navigate('/login')}
            className="group relative flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition-transform hover:scale-[1.04] active:scale-95 md:px-6"
            title="Login"
          >
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 w-1/3 bg-white/30 opacity-0 group-hover:opacity-100"
              style={{ animation: 'cb-shine 1.1s ease-in-out infinite' }}
            />
            <LogIn className="relative h-4 w-4" />
            <span className="relative">Sign In</span>
          </button>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center justify-center overflow-hidden">
        {/* Mobile hero */}
        <div className="relative w-full md:hidden">
          <img
            src="/welcome 2.jpg"
            alt="Welcome Background Mobile"
            className="block h-auto w-full object-top"
            style={{
              WebkitMaskImage: 'linear-gradient(to bottom, black 62%, transparent 100%)',
              maskImage: 'linear-gradient(to bottom, black 62%, transparent 100%)',
            }}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#070914]/80 via-[#070914]/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-5 z-20 flex flex-col items-center gap-3 px-4">
            <div className="flex w-full max-w-xs gap-2 rounded-full border border-white/15 bg-slate-950/60 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-xl">
              <button
                onClick={() => scrollTo('classes')}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-white to-indigo-50 px-4 py-2.5 text-xs font-bold text-slate-900 shadow-lg active:scale-95"
              >
                View Classes <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => scrollTo('contact')}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 active:scale-95"
              >
                Contact
              </button>
            </div>
          </div>
        </div>

        {/* Desktop hero */}
        <div className="relative hidden w-full md:block md:min-h-screen">
          <div className="absolute inset-0">
            <img
              src="/welcome.jpg"
              alt="Welcome Background Desktop"
              className="h-full w-full object-cover object-top"
              style={{
                WebkitMaskImage: 'linear-gradient(to bottom, black 72%, transparent 100%)',
                maskImage: 'linear-gradient(to bottom, black 72%, transparent 100%)',
              }}
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#070914]/80 via-[#070914]/25 to-transparent" />
          </div>

          <div className="absolute inset-x-0 bottom-7 z-20 flex flex-col items-center gap-4">
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/60 p-1.5 shadow-[0_16px_48px_rgba(0,0,0,0.65)] backdrop-blur-xl">
              <button
                onClick={() => scrollTo('classes')}
                className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-white to-indigo-50 px-6 py-3 text-sm font-bold text-slate-900 shadow-lg shadow-indigo-500/20 transition-all hover:-translate-y-0.5 hover:shadow-indigo-500/40"
              >
                View Classes
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                onClick={() => scrollTo('contact')}
                className="rounded-full px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/15"
              >
                Contact Us
              </button>
            </div>
            <button
              onClick={() => scrollTo('about')}
              className="flex animate-bounce flex-col items-center text-indigo-300/80"
              aria-label="Scroll down"
            >
              <span className="mb-1 text-[11px] font-semibold uppercase tracking-[0.25em]">Scroll</span>
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Interactive 3D Chemistry Atom (under View Classes & Contact Us on mobile & desktop) */}
        <div className="relative z-10 h-96 w-full mix-blend-screen md:h-[520px]">
          <ChemAtomCanvas
            desktopCenter={{ x: 0.5, y: 0.5 }}
            mobileCenter={{ x: 0.5, y: 0.5 }}
            mobileScale={2.4}
            desktopScale={2.1}
          />
        </div>
      </section>

      {/* About + Results (bento) */}
      <section id="about" className="relative z-10 px-4 py-16 md:px-6 md:py-28">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <SectionHeading eyebrow="Leading the Way" title="Learn from the Best" icon={BookOpen} />
          </Reveal>

          <div className="grid gap-6 lg:grid-cols-5">
            {/* About card */}
            <Reveal className="lg:col-span-3">
              <article className="relative h-full overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-6 shadow-2xl shadow-black/30 backdrop-blur-xl md:p-10">
                <div aria-hidden className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />

                <div className="relative flex flex-col items-center gap-8 sm:flex-row sm:items-start">
                  <div className="group relative shrink-0">
                    <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 opacity-40 blur-2xl transition-opacity duration-500 group-hover:opacity-80" />
                    <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-3xl border border-white/20 bg-white p-3 shadow-2xl transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-2 md:h-40 md:w-40 md:p-4">
                      <img src="/logo.png" alt="Founder/Instructor" className="h-full w-full object-contain" />
                    </div>
                  </div>

                  <div className="flex-1 space-y-5 text-center text-base leading-[1.95] text-slate-300 sm:text-left md:text-[17px]">
                    <p className="text-lg font-medium text-white md:text-xl">
                      ChemBridge හිදී, සෑම සිසුවෙකුටම රසායන විද්‍යාව විෂයෙහි විශිෂ්ටත්වයට පත්වීමට අවශ්‍ය දැනුම, කුසලතා සහ ආත්මවිශ්වාසය වර්ධනය කරගත හැකි බව අපි විශ්වාස කරමු. රසායන විද්‍යාව යනු හුදෙක් මතක තබාගත යුතු විෂයක් නොව, අවබෝධයෙන්, තර්කානුකූලව සහ ප්‍රායෝගිකව ඉගෙන ගත යුතු විෂයයකි. එබැවින්, සෑම සිසුවෙකුගේම ඉගෙනුම් අවශ්‍යතා හඳුනාගෙන, ඔවුන්ට පහසුවෙන් විෂය කරුණු අවබෝධ කරගැනීමට සහ තම අධ්‍යාපනික ඉලක්ක සාර්ථකව ළඟා කරගැනීමට අවශ්‍ය මඟපෙන්වීම ලබාදීම අපගේ ප්‍රධාන අරමුණයි.
                    </p>
                    <p className="sm:text-justify">
                      ප්‍රවීණ මඟපෙන්වීම, අන්තර්ක්‍රියාකාරී ඉගෙනුම් අත්දැකීම්, පැහැදිලි විෂය කරුණු විවරණය සහ විභාග ඉලක්ක කරගත් අධ්‍යයන සම්පත් ඔස්සේ, රසායන විද්‍යාව පිළිබඳ ගැඹුරු අවබෝධයක් සිසුන් තුළ ගොඩනැංවීමට අපි කැපවී සිටිමු. එමෙන්ම, ආදර්ශ ප්‍රශ්න, පසුගිය විභාග ප්‍රශ්න, පුහුණු ප්‍රශ්නාවලි සහ ක්‍රමානුකූල ඇගයීම් මඟින් සිසුන්ගේ දුර්වලතා හඳුනාගෙන ඒවා වැඩිදියුණු කිරීමට ද අපි අවධානය යොමු කරමු.
                    </p>
                    <p className="sm:text-justify">
                      අපගේ අරමුණ විභාගවලදී ඉහළ ලකුණු ලබාගැනීමට සිසුන්ට උපකාර කිරීම පමණක් නොව, ස්වාධීනව සිතීමේ හැකියාව, ගැටලු විසඳීමේ කුසලතා සහ අඛණ්ඩව ඉගෙනීමට ඇති උනන්දුව ද වර්ධනය කිරීමයි. සෑම පියවරකදීම නිවැරදි මඟපෙන්වීම සහ විශ්වාසදායක ඉගෙනුම් සහාය ලබාදෙමින්, සිසුන්ගේ විෂය දැනුම, ආත්මවිශ්වාසය සහ අධ්‍යාපනික ජයග්රහණ ඉහළ නැංවීම අපගේ අරමුණ වේ.
                    </p>
                    <p className="inline-flex items-start gap-2 rounded-2xl border border-indigo-400/20 bg-indigo-500/10 px-5 py-4 text-left font-semibold text-indigo-100">
                      <Sparkles className="mt-1.5 h-4 w-4 shrink-0 text-indigo-300" />
                      ChemBridge සමඟින්, රසායන විද්‍යාව පහසුවෙන් අවබෝධ කරගෙන, අභියෝග විශ්වාසයෙන් ජයගෙන, ඔබේ අනාගත සාර්ථකත්වය කරා පියනඟන්න.
                    </p>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* Results card */}
            <Reveal delay={120} className="lg:col-span-2">
              <div
                id="results"
                role="button"
                tabIndex={0}
                onClick={() => setIsImageOpen(true)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setIsImageOpen(true)}
                className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-amber-500/[0.10] via-white/[0.04] to-transparent p-6 shadow-2xl shadow-black/30 backdrop-blur-xl transition-all duration-500 hover:border-amber-400/30 md:p-8"
              >
                <Award className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 text-amber-300/5 transition-transform duration-700 group-hover:scale-110 group-hover:rotate-12" />

                <div className="relative mb-6 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-3 text-amber-300">
                      <GraduationCap className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold leading-tight md:text-2xl">Our First Batch Results</h3>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/5 p-2.5 text-slate-400 transition-colors group-hover:border-indigo-400/40 group-hover:text-indigo-300">
                    <ZoomIn className="h-5 w-5" />
                  </span>
                </div>

                <div className="relative flex flex-1 flex-col items-center justify-center">
                  <div className="overflow-hidden rounded-2xl border border-white/10 shadow-xl">
                    <img
                      src="/results.jpg"
                      alt="Results Showcase"
                      className="h-auto w-full object-contain transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-5 flex items-center gap-2 text-sm font-medium text-slate-400">
                    A legacy of excellence
                    <span className="text-slate-600">•</span>
                    <span className="text-indigo-300">Tap to enlarge</span>
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Learning Process */}
      <section id="process" className="relative z-10 px-4 py-16 md:px-6 md:py-24">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <SectionHeading
              eyebrow="Our Methodology"
              title="Our Learning Process"
              icon={Layers}
            />
          </Reveal>

          <div className="relative">
            {/* Desktop connecting gradient rail */}
            <div
              aria-hidden
              className="pointer-events-none absolute left-[10%] right-[10%] top-11 hidden h-px bg-gradient-to-r from-sky-500/40 via-amber-400/50 via-50% to-rose-500/40 lg:block"
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {learningProcess.map(({ step, title, description, Icon, accent, ring, activeBorder }, idx) => {
                const isActive = activeStep === idx;
                return (
                  <Reveal key={step} delay={idx * 80} className="h-full">
                    <div
                      role="button"
                      tabIndex={0}
                      onMouseEnter={() => setActiveStep(idx)}
                      onClick={() => setActiveStep(idx)}
                      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setActiveStep(idx)}
                      className={`group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[1.75rem] border p-6 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1.5 ${
                        isActive
                          ? `${activeBorder} shadow-2xl`
                          : `border-white/10 bg-white/[0.04] hover:bg-white/[0.07] ${ring}`
                      }`}
                    >
                      {/* Ambient corner glow */}
                      <div
                        aria-hidden
                        className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${accent} blur-3xl transition-opacity duration-500 ${
                          isActive ? 'opacity-35' : 'opacity-10 group-hover:opacity-25'
                        }`}
                      />

                      {/* Top row: Icon badge + Step pill */}
                      <div className="relative mb-6 flex items-center justify-between">
                        <div className="relative">
                          <div
                            className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${accent} blur-md transition-opacity duration-500 ${
                              isActive ? 'opacity-70' : 'opacity-25 group-hover:opacity-55'
                            }`}
                          />
                          <div
                            className={`relative flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br ${accent} text-white shadow-lg transition-transform duration-500 group-hover:scale-105`}
                          >
                            {idx === 4 ? (
                              <span className="text-lg font-extrabold tracking-tight">A+</span>
                            ) : (
                              <Icon className="h-5 w-5" />
                            )}
                          </div>
                        </div>

                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold tracking-widest text-slate-300">
                          {step}
                        </span>
                      </div>

                      {/* Text */}
                      <h3 className="relative text-lg font-bold leading-snug text-white">
                        {title}
                      </h3>
                      <p className="relative mt-3 flex-1 text-sm leading-relaxed text-slate-300/90">
                        {description}
                      </p>

                      {/* Bottom accent bar */}
                      <div
                        className={`mt-5 h-0.5 rounded-full bg-gradient-to-r ${accent} transition-all duration-500 ${
                          isActive ? 'w-full opacity-100' : 'w-8 opacity-40 group-hover:w-16 group-hover:opacity-80'
                        }`}
                      />
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Classes */}
      <section id="classes" className="relative z-10 px-4 py-16 md:px-6 md:py-24">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <SectionHeading eyebrow="Timetable" title="Class Locations & Schedules" icon={MapPin} />
          </Reveal>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {classSchedules.map((s, idx) => (
              <Reveal key={idx} delay={idx * 90}>
                <div className="group relative h-full overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1.5 hover:border-white/25 hover:bg-white/[0.07]">
                  {/* glow */}
                  <div
                    aria-hidden
                    className={`absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br ${s.glow} opacity-20 blur-3xl transition-opacity duration-500 group-hover:opacity-50`}
                  />
                  <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${s.glow}`} />

                  <div className="relative flex items-start justify-between gap-3">
                    <h3 className="text-xl font-bold leading-tight">{s.batch}</h3>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${s.chip}`}
                    >
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
                      </span>
                      {s.status}
                    </span>
                  </div>

                  <ul className="relative mt-6 space-y-3.5 text-sm text-slate-300">
                    <li className="flex items-start gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/5">
                        <MapPin className="h-4 w-4 text-slate-400" />
                      </span>
                      <span className="pt-1.5 font-medium">{s.location}</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/5">
                        <Calendar className="h-4 w-4 text-slate-400" />
                      </span>
                      <span className="font-medium">Every {s.day}</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/5">
                        <Clock className="h-4 w-4 text-slate-400" />
                      </span>
                      <span className="font-medium">{s.time}</span>
                    </li>
                  </ul>

                  <button
                    onClick={() => scrollTo('contact')}
                    className="relative mt-6 flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-100 transition-all hover:border-indigo-400/40 hover:bg-indigo-500/20"
                  >
                    Join Class
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="relative z-10 px-4 pb-16 pt-10 md:px-6 md:pb-24">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-indigo-600/30 via-slate-900/80 to-fuchsia-700/20 p-6 shadow-2xl shadow-indigo-950/50 backdrop-blur-xl md:p-12">
              <div aria-hidden className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
              <div aria-hidden className="absolute -left-16 -top-24 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl" />

              <div className="relative grid grid-cols-1 items-center gap-10 md:grid-cols-2">
                {/* Social */}
                <div>
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-300">
                    <Share2 className="h-4 w-4" /> Connect With Us
                  </div>
                  <h3 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                    Stay Updated & Join Community
                  </h3>
                  <p className="mt-4 max-w-md text-slate-300">
                    Follow our social channels for regular lessons, notifications, and interactive discussions.
                  </p>

                  <div className="mt-8 flex flex-wrap gap-3">
                    {socials.map(({ name, href, Icon, hover }) => (
                      <a
                        key={name}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-5 py-3.5 text-sm font-semibold backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 ${hover}`}
                      >
                        <Icon className="h-5 w-5" />
                        {name}
                      </a>
                    ))}
                  </div>
                </div>

                {/* Direct contacts */}
                <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-slate-950/40 p-5 backdrop-blur-xl sm:p-7">
                  <h4 className="flex items-center gap-2 text-xl font-bold">
                    <Phone className="h-5 w-5 text-indigo-300" /> Need Help or Information?
                  </h4>

                  <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10 sm:flex-row sm:items-center">
                    <div>
                      <p className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-indigo-300">
                        Instructor
                      </p>
                      <p className="text-lg font-bold">Ashan Sir</p>
                    </div>
                    <a
                      href="tel:0705520959"
                      className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-3 text-sm font-semibold shadow-lg shadow-indigo-500/30 transition-transform hover:scale-[1.03] active:scale-95"
                    >
                      <Phone className="h-4 w-4" /> 070 552 0959
                    </a>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-indigo-300">
                      Contact Admin
                    </p>
                    <p className="mb-4 text-sm font-bold">Hasintha Karunasena / Ravindu Deshan</p>
                    <a
                      href="tel:0740155058"
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-slate-800/80 py-3 text-sm font-semibold transition-colors hover:bg-slate-700"
                    >
                      <UserCheck className="h-4 w-4 text-emerald-400" /> Call Admin: 074 015 5058
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <p className="mt-10 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} ChemBridge. All rights reserved.
          </p>
        </div>
      </section>

      {/* Fullscreen image modal */}
      {isImageOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
          style={{ animation: 'cb-fade-in .25s ease-out' }}
          onClick={() => setIsImageOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Results"
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-5xl items-center justify-center"
            style={{ animation: 'cb-pop .3s ease-out' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsImageOpen(false)}
              className="group absolute -right-2 -top-3 z-10 rounded-full border border-white/20 bg-slate-900/90 p-2.5 text-white shadow-lg backdrop-blur transition-colors hover:border-rose-400 hover:bg-rose-500 sm:-right-5 sm:-top-5"
              aria-label="Close"
            >
              <X className="h-5 w-5 transition-transform group-hover:rotate-90" />
            </button>
            <img
              src="/results.jpg"
              alt="Full Results Showcase"
              className="h-auto max-h-[85vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl ring-1 ring-white/10"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Welcome;
