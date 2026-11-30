import { Sparkles, Star } from 'lucide-react';

interface CoolBackgroundProps {
  reducedMotion: boolean;
}

const BUBBLES = [
  { size: 'w-16 h-16', top: '8%', left: '4%', delay: '0s', border: 'border-sky-400/75', bg: 'bg-sky-300/30' },
  { size: 'w-24 h-24', top: '14%', right: '5%', delay: '1.1s', border: 'border-violet-400/65', bg: 'bg-violet-300/25' },
  { size: 'w-12 h-12', top: '30%', left: '9%', delay: '2.3s', border: 'border-cyan-400/75', bg: 'bg-cyan-300/30' },
  { size: 'w-14 h-14', top: '38%', right: '12%', delay: '0.6s', border: 'border-amber-400/70', bg: 'bg-amber-300/30' },
  { size: 'w-20 h-20', top: '52%', left: '3%', delay: '1.8s', border: 'border-emerald-400/65', bg: 'bg-emerald-300/25' },
  { size: 'w-16 h-16', top: '63%', right: '4%', delay: '3.1s', border: 'border-pink-400/70', bg: 'bg-pink-300/25' },
  { size: 'w-11 h-11', top: '75%', left: '13%', delay: '2.7s', border: 'border-blue-400/70', bg: 'bg-blue-300/30' },
  { size: 'w-20 h-20', top: '82%', right: '10%', delay: '0.9s', border: 'border-teal-400/70', bg: 'bg-teal-300/25' },
  { size: 'w-12 h-12', top: '22%', left: '48%', delay: '1.5s', border: 'border-fuchsia-400/65', bg: 'bg-fuchsia-200/25' },
  { size: 'w-14 h-14', top: '76%', left: '62%', delay: '1.2s', border: 'border-cyan-400/65', bg: 'bg-cyan-200/25' },
];

const SPARKLE_SPOTS = [
  { top: '12%', left: '18%', color: 'text-amber-500', delay: '0s', icon: 'sparkle' },
  { top: '27%', right: '8%', color: 'text-violet-500', delay: '1.5s', icon: 'star' },
  { top: '55%', left: '8%', color: 'text-cyan-500', delay: '2.4s', icon: 'sparkle' },
  { top: '77%', right: '17%', color: 'text-pink-500', delay: '0.8s', icon: 'star' },
  { top: '42%', left: '24%', color: 'text-emerald-500', delay: '1.9s', icon: 'sparkle' },
  { top: '34%', left: '78%', color: 'text-teal-500', delay: '1.1s', icon: 'sparkle' },
];

export function CoolBackground({ reducedMotion }: CoolBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-gradient-to-br from-sky-100 via-fuchsia-50/60 to-amber-100/75 dark:from-[#070b14] dark:via-[#0b1120] dark:to-[#0f172a] transition-colors duration-300"
    >
      {/* Static polka-dot pattern (zero full-viewport repaint) */}
      <div
        className="absolute inset-0 opacity-[0.48] dark:opacity-[0.12]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 2px 2px, rgba(59, 130, 246, 0.2) 1.6px, transparent 0), radial-gradient(circle at 15px 15px, rgba(236, 72, 153, 0.14) 1.4px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Zero-blur GPU-cheap radial ambient washes */}
      <div
        className="absolute -top-28 -left-24 w-[32rem] h-[32rem] rounded-full dark:opacity-45"
        style={{
          background: 'radial-gradient(circle, rgba(125, 211, 252, 0.42) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute top-[14%] -right-28 w-[34rem] h-[34rem] rounded-full dark:opacity-40"
        style={{
          background: 'radial-gradient(circle, rgba(196, 181, 253, 0.36) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute top-[48%] -left-24 w-[28rem] h-[28rem] rounded-full dark:opacity-25"
        style={{
          background: 'radial-gradient(circle, rgba(252, 211, 77, 0.34) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute -bottom-32 right-[12%] w-[30rem] h-[30rem] rounded-full dark:opacity-35"
        style={{
          background: 'radial-gradient(circle, rgba(110, 231, 183, 0.36) 0%, transparent 70%)',
        }}
      />

      {/* Lightweight GPU-composited soap-wash bubbles (no backdrop-filter) */}
      {BUBBLES.map((b, idx) => (
        <div
          key={idx}
          className={`absolute rounded-full border-2 will-change-transform ${b.size} ${b.border} ${b.bg} dark:opacity-20 ${
            reducedMotion
              ? 'opacity-35'
              : idx % 2 === 0
              ? 'animate-bubble-drift'
              : 'animate-orbit-float'
          }`}
          style={{
            top: b.top,
            left: b.left,
            right: b.right,
            animationDelay: b.delay,
          }}
        >
          <span className="absolute top-2 left-2.5 w-2.5 h-2.5 rounded-full bg-white/95 dark:bg-white/30" />
          <span className="absolute bottom-2 right-2.5 w-1.5 h-1.5 rounded-full bg-white/75 dark:bg-white/20" />
        </div>
      ))}

      {/* Twinkling spinning background stars & sparkles */}
      {SPARKLE_SPOTS.map((s, idx) => (
        <div
          key={idx}
          className={`hidden sm:block absolute will-change-transform ${s.color} dark:opacity-35 ${
            reducedMotion
              ? 'opacity-35'
              : idx % 2 === 0
              ? 'opacity-80 animate-twinkle'
              : 'opacity-75 animate-spin-slow'
          }`}
          style={{
            top: s.top,
            left: s.left,
            right: s.right,
            animationDelay: s.delay,
          }}
        >
          {s.icon === 'star' ? (
            <Star className="w-6 h-6 fill-current" />
          ) : (
            <Sparkles className="w-7 h-7" />
          )}
        </div>
      ))}
    </div>
  );
}
