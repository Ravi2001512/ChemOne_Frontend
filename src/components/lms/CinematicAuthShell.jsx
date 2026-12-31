import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  CircleAlert,
  ClipboardCheck,
  Eye,
  EyeOff,
  FileText,
  FlaskConical,
  LoaderCircle,
  Lock,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import "../../styles/login.css";

const POSTER = "/images/chemistry-hero-poster.webp";
const VIDEO_SRC = "/bg.mp4?v=20261231";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const REDUCED_DATA = "(prefers-reduced-data: reduce)";

const isDataSaving = () =>
  window.matchMedia(REDUCED_DATA).matches || navigator.connection?.saveData === true;

export function BrandMark() {
  return (
    <Link to="/" className="cb-auth-logo" aria-label="ChemBridge home">
      <span className="cb-auth-logo-mark">
        <img src="/images/logo.webp" width="72" height="72" alt="" />
      </span>
      <span>
        Chem<b>Bridge</b>
      </span>
    </Link>
  );
}

function CinematicBackdrop() {
  const videoRef = useRef(null);
  const [still, setStill] = useState(() => window.matchMedia(REDUCED_MOTION).matches);
  const [dataSaving, setDataSaving] = useState(isDataSaving);
  const [manualPaused, setManualPaused] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);

  const useVideo = !dataSaving && !still && !failed;
  const shouldPlay = useVideo && !manualPaused && !hidden;

  useEffect(() => {
    const motion = window.matchMedia(REDUCED_MOTION);
    const data = window.matchMedia(REDUCED_DATA);
    const update = () => {
      setStill(motion.matches);
      setDataSaving(isDataSaving());
    };
    const onVisibility = () => setHidden(document.hidden);
    motion.addEventListener("change", update);
    data.addEventListener("change", update);
    navigator.connection?.addEventListener("change", update);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      motion.removeEventListener("change", update);
      data.removeEventListener("change", update);
      navigator.connection?.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    element.defaultMuted = true;
    element.muted = true;

    if (shouldPlay) {
      const promise = element.play();
      if (promise !== undefined) {
        promise
          .then(() => {
            setAutoplayBlocked(false);
            setPlaying(!element.paused);
            if (element.readyState >= 2) setReady(true);
          })
          .catch((err) => {
            if (err?.name !== "AbortError") {
              setAutoplayBlocked(true);
              setPlaying(false);
            }
          });
      }
    } else {
      element.pause();
    }
  }, [shouldPlay, useVideo]);

  const handleToggle = () => {
    const element = videoRef.current;
    if (!element) return;
    if (!element.paused && !autoplayBlocked) {
      setManualPaused(true);
      setAutoplayBlocked(false);
      element.pause();
      setPlaying(false);
      return;
    }
    setManualPaused(false);
    element.defaultMuted = true;
    element.muted = true;
    const promise = element.play();
    if (promise !== undefined) {
      promise
        .then(() => {
          setAutoplayBlocked(false);
          setPlaying(true);
          if (element.readyState >= 2) setReady(true);
        })
        .catch((err) => {
          if (err?.name !== "AbortError") {
            setAutoplayBlocked(true);
            setPlaying(false);
          }
        });
    }
  };

  return (
    <>
      <div className="cb-auth-backdrop" aria-hidden="true">
        <img
          className="cb-auth-poster"
          src={POSTER}
          width="1280"
          height="720"
          alt=""
          fetchPriority="high"
        />
        {useVideo && (
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={POSTER}
            aria-hidden="true"
            className="cb-auth-video"
            data-ready={ready && !autoplayBlocked}
            onLoadedData={() => setReady(true)}
            onCanPlay={() => setReady(true)}
            onTimeUpdate={() => setReady(true)}
            onPlay={() => {
              setPlaying(true);
              setAutoplayBlocked(false);
            }}
            onPlaying={() => {
              setReady(true);
              setPlaying(true);
              setAutoplayBlocked(false);
            }}
            onPause={() => setPlaying(false)}
            onError={() => setFailed(true)}
          >
            <source src={VIDEO_SRC} type="video/mp4" />
          </video>
        )}
      </div>
      <div className="cb-auth-scrim" aria-hidden="true" />
      {useVideo && (
        <button
          type="button"
          className="cb-auth-video-btn"
          data-blocked={autoplayBlocked}
          aria-pressed={!playing}
          aria-label={playing ? "Pause background video" : "Play background video"}
          onClick={handleToggle}
        >
          {playing ? (
            <Pause size={15} fill="currentColor" />
          ) : (
            <Play size={15} fill="currentColor" />
          )}
        </button>
      )}
    </>
  );
}

const DEFAULT_FEATURES = [
  { icon: FileText, label: "Daily Worksheets" },
  { icon: ClipboardCheck, label: "Interactive Tests" },
  { icon: Sparkles, label: "Smart Learning" },
];

export function CinematicAuthShell({
  title,
  subtitle,
  error,
  icon = Atom,
  backTo = "/",
  backLabel = "Back to Home",
  badge = "G.C.E. Advanced Level Chemistry",
  headlineTop = "Welcome back to",
  headlineAccent = "ChemBridge.",
  description = "Your chemistry journey continues here.",
  sinhala = "රසායන විද්‍යාවෙන් අනාගතය ජයගන්න.",
  mobileTagline = "Your chemistry journey continues here.",
  features = DEFAULT_FEATURES,
  wide = false,
  headingId = "auth-heading",
  children,
}) {
  const CardIcon = icon;
  return (
    <main className="cb-login-page">
      <CinematicBackdrop />

      <div className="cb-auth-shell">
        <section className="cb-auth-brand-col" aria-label="ChemBridge welcome">
          <BrandMark />

          <div className="cb-auth-copy">
            <p className="cb-auth-badge">
              <FlaskConical size={14} aria-hidden="true" />
              {badge}
            </p>
            <h1 className="cb-auth-headline">
              {headlineTop}
              <br />
              <span>{headlineAccent}</span>
            </h1>
            <p className="cb-auth-desc">{description}</p>
            <p className="cb-auth-sinhala" lang="si">
              {sinhala}
            </p>

            {features?.length > 0 && (
              <ul className="cb-auth-features" aria-label="Platform highlights">
                {features.map((item) => {
                  const FeatIcon = item.icon;
                  return (
                    <li key={item.label}>
                      <FeatIcon size={16} aria-hidden="true" />
                      {item.label}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="cb-auth-instructor">
            <span className="cb-auth-instructor-line" aria-hidden="true" />
            <div>
              <strong>Ashan Umayanga</strong>
              <span>A/L Chemistry</span>
            </div>
          </div>
        </section>

        <section className="cb-auth-card-col" aria-labelledby={headingId}>
          <div className="cb-auth-mobile-header">
            <BrandMark />
            <p className="cb-auth-mobile-tagline">{mobileTagline}</p>
          </div>

          <div className={`cb-auth-card-wrap${wide ? " is-wide" : ""}`}>
            <div className="cb-auth-card">
              <Link className="cb-auth-back" to={backTo}>
                <ArrowLeft size={16} aria-hidden="true" />
                {backLabel}
              </Link>

              <header className="cb-auth-card-head">
                <div className="cb-auth-card-icon" aria-hidden="true">
                  <CardIcon size={22} strokeWidth={1.75} />
                </div>
                <h2 id={headingId} className="cb-auth-title">
                  {title}
                </h2>
                <p className="cb-auth-subtitle">{subtitle}</p>
              </header>

              {error && (
                <p role="alert" className="cb-auth-alert">
                  <CircleAlert size={18} aria-hidden="true" />
                  <span>{error}</span>
                </p>
              )}

              {children}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export function AuthField({
  label,
  type = "text",
  icon = Lock,
  id: customId,
  className = "",
  ...props
}) {
  const Icon = icon;
  const generatedId = useId();
  const id = customId || generatedId;
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="cb-auth-field">
      <label htmlFor={id}>{label}</label>
      <div className={`cb-auth-input-wrap${isPassword ? " has-toggle" : ""}`}>
        <Icon size={18} className="cb-auth-input-icon" aria-hidden="true" />
        <input
          id={id}
          type={isPassword && visible ? "text" : type}
          className={className}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="cb-auth-eye"
            aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            aria-pressed={visible}
            onClick={() => setVisible((prev) => !prev)}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </div>
  );
}

export function AuthSubmitButton({ loading, loadingText = "Please wait...", children }) {
  return (
    <button
      type="submit"
      className="cb-auth-submit"
      disabled={loading}
      aria-busy={loading}
    >
      {loading ? (
        <>
          <LoaderCircle className="animate-spin" size={18} aria-hidden="true" />
          {loadingText}
        </>
      ) : (
        <>
          {children}
          <ArrowRight size={18} className="cb-auth-submit-arrow" aria-hidden="true" />
        </>
      )}
    </button>
  );
}
