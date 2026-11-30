import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface ConfettiExplosionProps {
  burstKey: number;
}

interface ConfettiPiece {
  id: number;
  colorClass: string;
  shapeClass: string;
  emoji?: string;
  peakX: number;
  driftX: number;
  peakY: number;
  fallY: number;
  rotateZ: number;
  rotateX: number;
  scale: number;
  duration: number;
  delay: number;
}

const CONFETTI_COLORS = [
  'bg-blue-600',
  'bg-sky-400',
  'bg-amber-400',
  'bg-emerald-500',
  'bg-rose-500',
  'bg-violet-500',
  'bg-cyan-400',
] as const;

const CONFETTI_SHAPES = [
  'w-2.5 h-5 rounded-sm',
  'w-3 h-3 rounded-[3px]',
  'w-3 h-3 rounded-full',
  'w-4 h-2 rounded-full',
] as const;

const CELEBRATION_EMOJIS = ['🎉', '🚗', '✨', '🫧', '🌟'] as const;

function createConfettiWave(waveSeed: number): ConfettiPiece[] {
  const pieces: ConfettiPiece[] = [];
  const count = 58;

  for (let i = 0; i < count; i++) {
    const isEmoji = i % 9 === 0;
    const angle = -Math.PI + Math.random() * Math.PI * 1.15 - Math.PI * 0.075;
    const speed = 130 + Math.random() * 270;
    const peakX = Math.cos(angle) * speed;
    const peakY = -Math.abs(Math.sin(angle) * speed) - 60 - Math.random() * 140;

    pieces.push({
      id: waveSeed * 1000 + i,
      colorClass: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      shapeClass: CONFETTI_SHAPES[i % CONFETTI_SHAPES.length],
      emoji: isEmoji ? CELEBRATION_EMOJIS[Math.floor(i / 9) % CELEBRATION_EMOJIS.length] : undefined,
      peakX,
      driftX: (Math.random() - 0.5) * 110,
      peakY,
      fallY: 280 + Math.random() * 260,
      rotateZ: (Math.random() > 0.5 ? 1 : -1) * (240 + Math.random() * 480),
      rotateX: (Math.random() - 0.5) * 360,
      scale: 0.85 + Math.random() * 0.65,
      duration: 1.7 + Math.random() * 0.75,
      delay: Math.random() * 0.14,
    });
  }

  return pieces;
}

export function ConfettiExplosion({ burstKey }: ConfettiExplosionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    if (burstKey <= 0 || shouldReduceMotion) {
      setPieces([]);
      return;
    }

    setPieces(createConfettiWave(burstKey));

    const timer = window.setTimeout(() => {
      setPieces([]);
    }, 2700);

    return () => window.clearTimeout(timer);
  }, [burstKey, shouldReduceMotion]);

  if (shouldReduceMotion || pieces.length === 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[9998] pointer-events-none overflow-hidden select-none"
    >
      <div className="absolute left-1/2 top-[46%] w-0 h-0">
        <AnimatePresence>
          {pieces.map((piece) =>
            piece.emoji ? (
              <motion.span
                key={piece.id}
                initial={{
                  x: 0,
                  y: 0,
                  scale: 0.35,
                  opacity: 1,
                  rotate: 0,
                }}
                animate={{
                  x: [0, piece.peakX * 0.65, piece.peakX, piece.peakX + piece.driftX],
                  y: [0, piece.peakY, piece.peakY * 0.35 + 120, piece.fallY],
                  scale: [0.35, piece.scale * 1.25, piece.scale, 0.65],
                  opacity: [1, 1, 1, 0],
                  rotate: [0, piece.rotateZ * 0.4, piece.rotateZ * 0.7],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: piece.duration,
                  delay: piece.delay,
                  times: [0, 0.26, 0.62, 1],
                  ease: 'easeOut',
                }}
                className="absolute -left-3 -top-3 text-2xl sm:text-3xl leading-none drop-shadow-sm will-change-transform"
              >
                {piece.emoji}
              </motion.span>
            ) : (
              <motion.div
                key={piece.id}
                initial={{
                  x: 0,
                  y: 0,
                  scale: 0.3,
                  opacity: 1,
                  rotate: 0,
                  rotateX: 0,
                }}
                animate={{
                  x: [0, piece.peakX * 0.65, piece.peakX, piece.peakX + piece.driftX],
                  y: [0, piece.peakY, piece.peakY * 0.3 + 140, piece.fallY],
                  scale: [0.3, piece.scale, piece.scale * 0.95, 0.55],
                  opacity: [1, 1, 1, 0],
                  rotate: [0, piece.rotateZ * 0.55, piece.rotateZ],
                  rotateX: [0, piece.rotateX, piece.rotateX * 1.8],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: piece.duration,
                  delay: piece.delay,
                  times: [0, 0.25, 0.62, 1],
                  ease: 'easeOut',
                }}
                className={`absolute -left-1.5 -top-1.5 ${piece.shapeClass} ${piece.colorClass} shadow-xs will-change-transform`}
              />
            )
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
