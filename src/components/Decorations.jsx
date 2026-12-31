import React, { useEffect, useState } from 'react';
import '../styles/Decorations.css';

const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';

const Decorations = ({ children }) => {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(DESKTOP_MEDIA_QUERY).matches : true
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  );

  useEffect(() => {
    const desktopMq = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const onDesktopChange = (e) => setIsDesktop(e.matches);
    const onMotionChange = (e) => setPrefersReducedMotion(e.matches);

    desktopMq.addEventListener('change', onDesktopChange);
    motionMq.addEventListener('change', onMotionChange);

    return () => {
      desktopMq.removeEventListener('change', onDesktopChange);
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, []);

  const videoSrc = isDesktop ? '/bg.mp4' : '/bg2.mp4';

  return (
    <div className="festival-theme-wrapper">
      {/* Event Background Layer */}
      {!prefersReducedMotion && (
        <div className="event-scene">
          <video
            key={videoSrc}
            className="event-image"
            src={videoSrc}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
          />
        </div>
      )}

      {/* Deep, peaceful ambient night background */}
      <div className="festival-ambient" />

      {/* Content Layer */}
      <div className="festival-content">
        {children}
      </div>
    </div>
  );
};

export default Decorations;
