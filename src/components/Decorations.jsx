import React, { useEffect, useRef } from 'react';
import '../styles/Decorations.css';

const SnowCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const createFlakes = () => {
      const count = width < 768 ? 55 : 110;
      return Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.4 + 0.8,
        speedY: Math.random() * 1.1 + 0.45,
        speedX: (Math.random() - 0.5) * 0.4,
        swayOffset: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.02 + 0.008,
        opacity: Math.random() * 0.55 + 0.25,
      }));
    };

    let flakes = createFlakes();

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      flakes = createFlakes();
    };

    window.addEventListener('resize', handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        flake.swayOffset += flake.swaySpeed;
        flake.y += flake.speedY;
        flake.x += flake.speedX + Math.sin(flake.swayOffset) * 0.35;

        if (flake.y > height + flake.radius) {
          flake.y = -flake.radius;
          flake.x = Math.random() * width;
        }
        if (flake.x > width + flake.radius) {
          flake.x = -flake.radius;
        } else if (flake.x < -flake.radius) {
          flake.x = width + flake.radius;
        }

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
        ctx.fill();
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[9998]"
    />
  );
};

const Decorations = ({ children }) => {
  return (
    <div className="festival-theme-wrapper">
      {/* Event Background Layer */}
      <div className="event-scene">
        {/* Desktop Video */}
        <video
          className="event-image hidden md:block"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/bg_poster.png"
        >
          <source src="/bg.mp4" type="video/mp4" />
        </video>

        {/* Mobile Video */}
        <video
          className="event-image block md:hidden"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/bg_poster2.png"
        >
          <source src="/bg2.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Deep, peaceful ambient night background */}
      <div className="festival-ambient" />

      {/* Falling Snow Layer */}
      <SnowCanvas />

      {/* Content Layer */}
      <div className="festival-content">
        {children}
      </div>
    </div>
  );
};

export default Decorations;
