import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface TouchEmojiBurstProps {
  enabled: boolean;
}

interface EmojiParticle {
  id: number;
  emoji: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  rotate: number;
  scale: number;
}

interface TapRipple {
  id: number;
  x: number;
  y: number;
}

const FITTING_EMOJIS = ['🚗', '✨', '🫧', '🧽', '🚙', '🌟', '🚘', '💦', '🧼'] as const;

const MAX_ACTIVE_PARTICLES = 24;

export function TouchEmojiBurst({ enabled }: TouchEmojiBurstProps) {
  const [particles, setParticles] = useState<EmojiParticle[]>([]);
  const [ripples, setRipples] = useState<TapRipple[]>([]);
  const nextIdRef = useRef(1);
  const lastBurstTimeRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (!enabled) {
      setParticles([]);
      setRipples([]);
      return;
    }

    const spawnBurst = (clientX: number, clientY: number) => {
      const now = Date.now();
      if (now - lastBurstTimeRef.current < 110) {
        return;
      }
      lastBurstTimeRef.current = now;

      if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return;
      if (clientX === 0 && clientY === 0) return;

      const count = 4;
      const created: EmojiParticle[] = Array.from({ length: count }).map((_, idx) => {
        const angle = -Math.PI / 2 + (idx - 1.5) * 0.5 + (Math.random() - 0.5) * 0.25;
        const distance = 48 + Math.random() * 48;
        const emoji = FITTING_EMOJIS[Math.floor(Math.random() * FITTING_EMOJIS.length)];

        return {
          id: nextIdRef.current++,
          emoji,
          x: clientX,
          y: clientY,
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance - 20,
          rotate: (Math.random() - 0.5) * 60,
          scale: 0.95 + Math.random() * 0.4,
        };
      });

      const rippleId = nextIdRef.current++;
      const createdIds = new Set(created.map((p) => p.id));

      setParticles((prev) => [...prev.slice(-(MAX_ACTIVE_PARTICLES - count)), ...created]);
      setRipples((prev) => [...prev.slice(-4), { id: rippleId, x: clientX, y: clientY }]);

      const timer = window.setTimeout(() => {
        setParticles((prev) => prev.filter((p) => !createdIds.has(p.id)));
        setRipples((prev) => prev.filter((r) => r.id !== rippleId));
      }, 950);
      timersRef.current.push(timer);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      spawnBurst(e.clientX, e.clientY);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden select-none"
    >
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={`ripple-${r.id}`}
            initial={{
              x: r.x - 24,
              y: r.y - 24,
              scale: 0.25,
              opacity: 0.75,
            }}
            animate={{
              x: r.x - 24,
              y: r.y - 24,
              scale: 2.2,
              opacity: 0,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-0 left-0 w-12 h-12 rounded-full border-2 border-sky-400/80 bg-cyan-300/20 will-change-transform"
          />
        ))}
        {particles.map((p) => (
          <motion.span
            key={p.id}
            initial={{
              x: p.x - 14,
              y: p.y - 14,
              scale: 0.45,
              opacity: 1,
              rotate: 0,
            }}
            animate={{
              x: p.x - 14 + p.dx,
              y: p.y - 14 + p.dy,
              scale: p.scale,
              opacity: 0,
              rotate: p.rotate,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.88, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-0 left-0 text-2xl sm:text-3xl leading-none will-change-transform"
          >
            {p.emoji}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}
