import React, { useEffect, useRef } from 'react';

/**
 * Generates vertices and unique edges for a subdivided icosahedron (geodesic / fullerene lattice).
 */
function createGeodesicSphere(subdivisions = 2) {
  const t = (1 + Math.sqrt(5)) / 2;

  const rawVertices = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ];

  const normalize = ([x, y, z]) => {
    const len = Math.hypot(x, y, z) || 1;
    return [x / len, y / len, z / len];
  };

  let vertices = rawVertices.map(normalize);
  let faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];

  for (let s = 0; s < subdivisions; s++) {
    const midpointCache = new Map();
    const nextFaces = [];

    const getMidpoint = (i1, i2) => {
      const key = i1 < i2 ? `${i1}_${i2}` : `${i2}_${i1}`;
      if (midpointCache.has(key)) return midpointCache.get(key);

      const v1 = vertices[i1];
      const v2 = vertices[i2];
      const mid = normalize([
        (v1[0] + v2[0]) * 0.5,
        (v1[1] + v2[1]) * 0.5,
        (v1[2] + v2[2]) * 0.5,
      ]);
      const idx = vertices.length;
      vertices.push(mid);
      midpointCache.set(key, idx);
      return idx;
    };

    for (const [a, b, c] of faces) {
      const ab = getMidpoint(a, b);
      const bc = getMidpoint(b, c);
      const ca = getMidpoint(c, a);
      nextFaces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    faces = nextFaces;
  }

  const edgeSet = new Set();
  const edges = [];
  for (const [a, b, c] of faces) {
    const pairs = [
      [a, b],
      [b, c],
      [c, a],
    ];
    for (const [u, v] of pairs) {
      const key = u < v ? `${u}_${v}` : `${v}_${u}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push([u, v]);
      }
    }
  }

  return { vertices, edges };
}

function rotatePoint([x, y, z], rx, ry, rz = 0) {
  // Rotate X
  const cy = Math.cos(rx);
  const sy = Math.sin(rx);
  const y1 = y * cy - z * sy;
  const z1 = y * sy + z * cy;

  // Rotate Y
  const cx = Math.cos(ry);
  const sx = Math.sin(ry);
  const x2 = x * cx + z1 * sx;
  const z2 = -x * sx + z1 * cx;

  if (rz === 0) return [x2, y1, z2];

  // Rotate Z
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  const x3 = x2 * cz - y1 * sz;
  const y3 = x2 * sz + y1 * cz;
  return [x3, y3, z2];
}

/**
 * Interactive 3D Chemistry Molecular Lattice & Electron Orbital Canvas.
 * Reacts to pointer movement, drag-to-spin, and click-to-excite quantum pulses.
 */
const ChemAtomCanvas = ({ className = '', desktopCenter = { x: 0.14, y: 0.16 }, mobileCenter = { x: 0.82, y: 0.14 }, mobileScale = 1, desktopScale = 1 }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const { vertices, edges } = createGeodesicSphere(2);

    // 3D tilted orbital rings with electrons
    const orbitals = [
      {
        radiusMult: 1.68,
        tiltX: 1.12,
        tiltY: 0.38,
        tiltZ: 0.2,
        color: [251, 146, 60], // Amber/orange
        glow: 'rgba(251, 146, 60, 0.95)',
        speed: 0.016,
        electrons: [0, Math.PI],
      },
      {
        radiusMult: 1.48,
        tiltX: -0.95,
        tiltY: 0.55,
        tiltZ: -0.35,
        color: [56, 189, 248], // Cyan/sky
        glow: 'rgba(56, 189, 248, 0.95)',
        speed: -0.021,
        electrons: [0.8, 0.8 + (Math.PI * 2) / 3, 0.8 + (Math.PI * 4) / 3],
      },
      {
        radiusMult: 1.85,
        tiltX: 0.42,
        tiltY: -0.82,
        tiltZ: 0.65,
        color: [167, 139, 250], // Violet/indigo
        glow: 'rgba(167, 139, 250, 0.9)',
        speed: 0.012,
        electrons: [1.6, 1.6 + Math.PI],
      },
    ];

    // Ambient floating stardust / chemical micro-particles
    const particles = Array.from({ length: 85 }, () => ({
      x: (Math.random() - 0.5) * 2.4,
      y: (Math.random() - 0.5) * 2.4,
      z: (Math.random() - 0.5) * 2.0,
      size: Math.random() * 1.8 + 0.6,
      alpha: Math.random() * 0.55 + 0.25,
      twinkleSpeed: Math.random() * 0.03 + 0.01,
      twinklePhase: Math.random() * Math.PI * 2,
      tint: Math.random() > 0.35 ? '125, 211, 252' : '253, 186, 116',
    }));

    let width = 0;
    let height = 0;
    let dpr = 1;
    let animationId = 0;

    // Interactive rotation & physics state
    let rotX = 0.28;
    let rotY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;
    let velX = 0;
    let velY = 0.0045;
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let pointerNormX = 0;
    let pointerNormY = 0;
    let pointerActive = false;
    let pulseEnergy = 0;
    let time = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion) render();
    }) : null;
    if (resizeObserver) resizeObserver.observe(canvas);

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      pointerNormX = (px / Math.max(rect.width, 1)) * 2 - 1;
      pointerNormY = (py / Math.max(rect.height, 1)) * 2 - 1;
      pointerActive = e.pointerType !== 'touch';

      targetTiltY = pointerNormX * 0.55;
      targetTiltX = -pointerNormY * 0.45;

      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        velY = dx * 0.005;
        velX = dy * 0.005;
        rotY += dx * 0.008;
        rotX += dy * 0.008;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
      }
    };

    const onPointerDown = (e) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      pulseEnergy = Math.min(1.4, pulseEnergy + 0.9);
      if (e.pointerType === 'touch') {
        pointerActive = false;
      }
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onPointerLeave = () => {
      isDragging = false;
      pointerActive = false;
      targetTiltX = 0;
      targetTiltY = 0;
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerLeave);
    canvas.addEventListener('pointerleave', onPointerLeave);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const minDim = Math.min(width, height);
      const isMobile = width < 768;
      const baseRadius = isMobile
        ? Math.max(34, Math.min(width * 0.10, minDim * 0.12, 54)) * mobileScale
        : Math.max(54, Math.min(minDim * 0.11, 88)) * desktopScale;
      const cx = width * (isMobile ? mobileCenter.x : desktopCenter.x);
      const cy = height * (isMobile ? mobileCenter.y : desktopCenter.y);
      const fov = baseRadius * 4.5;

      if (!prefersReducedMotion) {
        time += 0.016;
        if (!isDragging) {
          rotY += velY + pulseEnergy * 0.015;
          rotX += velX;
          velX *= 0.95;
          velY = velY * 0.97 + 0.0042 * 0.03;
        }
        currentTiltX += (targetTiltX - currentTiltX) * 0.07;
        currentTiltY += (targetTiltY - currentTiltY) * 0.07;
        pulseEnergy *= 0.94;
      }

      const rx = rotX + currentTiltX;
      const ry = rotY + currentTiltY;

      const project = ([x, y, z]) => {
        const scale = fov / (fov + z);
        return {
          x: cx + x * scale,
          y: cy + y * scale,
          z,
          scale,
        };
      };

      // 1. Ambient core & quantum aura
      const auraRadius = baseRadius * (2.1 + pulseEnergy * 0.35);
      const aura = ctx.createRadialGradient(cx, cy, baseRadius * 0.15, cx, cy, auraRadius);
      aura.addColorStop(0, `rgba(56, 189, 248, ${0.22 + pulseEnergy * 0.18})`);
      aura.addColorStop(0.45, 'rgba(99, 102, 241, 0.10)');
      aura.addColorStop(1, 'rgba(7, 9, 20, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, auraRadius, 0, Math.PI * 2);
      ctx.fill();

      // 2. Floating ambient particles
      for (const p of particles) {
        p.twinklePhase += p.twinkleSpeed;
        const rotated = rotatePoint(
          [p.x * baseRadius * 1.45, p.y * baseRadius * 1.45, p.z * baseRadius * 1.45],
          rx * 0.45,
          ry * 0.45
        );
        const proj = project(rotated);
        const twinkle = 0.55 + 0.45 * Math.sin(p.twinklePhase);
        const alpha = p.alpha * twinkle * Math.max(0.25, proj.scale);

        ctx.fillStyle = `rgba(${p.tint}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, p.size * proj.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Project geodesic molecular vertices
      const pulseScale = 1 + pulseEnergy * 0.07 * Math.sin(time * 12);
      const projectedVerts = vertices.map((v) => {
        const scaled = [
          v[0] * baseRadius * pulseScale,
          v[1] * baseRadius * pulseScale,
          v[2] * baseRadius * pulseScale,
        ];
        const rotated = rotatePoint(scaled, rx, ry);
        return project(rotated);
      });

      // 4. Draw molecular bonds (edges) sorted back-to-front
      const sortedEdges = edges
        .map(([u, v]) => ({
          u: projectedVerts[u],
          v: projectedVerts[v],
          depth: (projectedVerts[u].z + projectedVerts[v].z) * 0.5,
        }))
        .sort((a, b) => b.depth - a.depth);

      for (const edge of sortedEdges) {
        const depthNorm = 1 - (edge.depth + baseRadius) / (baseRadius * 2);
        const clamped = Math.max(0.12, Math.min(1, depthNorm));
        const alpha = 0.14 + clamped * (0.58 + pulseEnergy * 0.25);

        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.7 + clamped * 1.05;
        ctx.beginPath();
        ctx.moveTo(edge.u.x, edge.u.y);
        ctx.lineTo(edge.v.x, edge.v.y);
        ctx.stroke();
      }

      // 5. Draw atomic vertices
      for (const pt of projectedVerts) {
        const depthNorm = 1 - (pt.z + baseRadius) / (baseRadius * 2);
        const clamped = Math.max(0.15, Math.min(1, depthNorm));
        const r = (1.1 + clamped * 1.9) * pt.scale;
        const alpha = 0.28 + clamped * 0.72;

        ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Draw 3D tilted electron orbital rings & electrons
      const ringSegments = 96;
      for (let oi = 0; oi < orbitals.length; oi++) {
        const orb = orbitals[oi];
        const r = baseRadius * orb.radiusMult;
        const [cr, cg, cb] = orb.color;

        const ringPoints = [];
        for (let i = 0; i <= ringSegments; i++) {
          const theta = (i / ringSegments) * Math.PI * 2;
          const local = [Math.cos(theta) * r, Math.sin(theta) * r, 0];
          const tilted = rotatePoint(
            local,
            orb.tiltX + currentTiltX * 0.65,
            orb.tiltY + currentTiltY * 0.65,
            orb.tiltZ + time * 0.08 * (oi % 2 === 0 ? 1 : -1)
          );
          ringPoints.push(project(tilted));
        }

        // Draw ring path with depth-modulated opacity
        for (let i = 0; i < ringSegments; i++) {
          const p1 = ringPoints[i];
          const p2 = ringPoints[i + 1];
          const avgZ = (p1.z + p2.z) * 0.5;
          const depthNorm = 1 - (avgZ + r) / (r * 2);
          const alpha = 0.16 + Math.max(0, Math.min(1, depthNorm)) * (0.62 + pulseEnergy * 0.2);

          ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1 + Math.max(0, depthNorm) * 1.1;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }

        // Draw orbiting electrons + energy trail
        const speedBoost = 1 + pulseEnergy * 2.2;
        for (let ei = 0; ei < orb.electrons.length; ei++) {
          if (!prefersReducedMotion) {
            orb.electrons[ei] += orb.speed * speedBoost;
          }
          const angle = orb.electrons[ei];

          // Comet trail
          const trailSteps = 10;
          for (let t = trailSteps; t >= 1; t--) {
            const trailAngle = angle - Math.sign(orb.speed) * t * 0.055;
            const tLocal = [Math.cos(trailAngle) * r, Math.sin(trailAngle) * r, 0];
            const tTilted = rotatePoint(
              tLocal,
              orb.tiltX + currentTiltX * 0.65,
              orb.tiltY + currentTiltY * 0.65,
              orb.tiltZ + time * 0.08 * (oi % 2 === 0 ? 1 : -1)
            );
            const tProj = project(tTilted);
            const fade = (1 - t / trailSteps) * 0.45;
            ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${fade.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(tProj.x, tProj.y, (3.2 * (1 - t / (trailSteps * 1.4))) * tProj.scale, 0, Math.PI * 2);
            ctx.fill();
          }

          // Electron core
          const eLocal = [Math.cos(angle) * r, Math.sin(angle) * r, 0];
          const eTilted = rotatePoint(
            eLocal,
            orb.tiltX + currentTiltX * 0.65,
            orb.tiltY + currentTiltY * 0.65,
            orb.tiltZ + time * 0.08 * (oi % 2 === 0 ? 1 : -1)
          );
          const eProj = project(eTilted);

          const eGlow = ctx.createRadialGradient(
            eProj.x,
            eProj.y,
            0,
            eProj.x,
            eProj.y,
            13 * eProj.scale
          );
          eGlow.addColorStop(0, '#ffffff');
          eGlow.addColorStop(0.35, orb.glow);
          eGlow.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);

          ctx.fillStyle = eGlow;
          ctx.beginPath();
          ctx.arc(eProj.x, eProj.y, 13 * eProj.scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 7. Subtle interactive pointer ring
      if (pointerActive && !prefersReducedMotion) {
        const px = (pointerNormX + 1) * 0.5 * width;
        const py = (pointerNormY + 1) * 0.5 * height;
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        animationId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (resizeObserver) resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerLeave);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      window.cancelAnimationFrame(animationId);
    };
  }, [desktopCenter.x, desktopCenter.y, desktopScale, mobileCenter.x, mobileCenter.y, mobileScale]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive 3D molecular atom visualization"
      className={`h-full w-full cursor-grab active:cursor-grabbing touch-pan-y ${className}`}
    />
  );
};

export default ChemAtomCanvas;
