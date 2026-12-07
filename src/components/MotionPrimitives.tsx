import React, { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'motion/react';

export const EASE_SWISS = [0.16, 1, 0.3, 1] as const;

interface SplitHeadlineProps {
  text: string;
  accentChar?: string;
  className?: string;
  style?: React.CSSProperties;
  as?: 'h1' | 'h2' | 'h3';
  delay?: number;
}

/**
 * Masked word-by-word kinetic baseline reveal (Swiss editorial poster feel).
 */
export const SplitHeadline: React.FC<SplitHeadlineProps> = ({
  text,
  accentChar,
  className = '',
  style,
  as = 'h2',
  delay = 0,
}) => {
  const words = text.split(' ');
  const isHero = as === 'h1';

  const content = (
    <>
      {words.map((word, idx) => {
        const isLast = idx === words.length - 1;
        return (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em] mr-[0.26em] last:mr-0"
          >
            <motion.span
              className="inline-block"
              initial={{ y: '115%', opacity: 0, rotate: 2.5 }}
              {...(isHero
                ? { animate: { y: '0%', opacity: 1, rotate: 0 } }
                : {
                    whileInView: { y: '0%', opacity: 1, rotate: 0 },
                    viewport: { once: true, amount: 0.35 },
                  })}
              transition={{
                duration: 0.62,
                delay: delay + idx * 0.045,
                ease: EASE_SWISS,
              }}
            >
              {word}
              {isLast && accentChar && (
                <span className="text-[#C7391E]">{accentChar}</span>
              )}
            </motion.span>
          </span>
        );
      })}
    </>
  );

  if (as === 'h1') {
    return (
      <h1 className={className} style={style}>
        {content}
      </h1>
    );
  }
  if (as === 'h3') {
    return (
      <h3 className={className} style={style}>
        {content}
      </h3>
    );
  }
  return (
    <h2 className={className} style={style}>
      {content}
    </h2>
  );
};

interface MagneticProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Spring-driven magnetic cursor pull for high-intent primary buttons.
 */
export const Magnetic: React.FC<MagneticProps> = ({
  children,
  strength = 0.28,
  className = 'inline-block',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 320, damping: 20, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 320, damping: 20, mass: 0.4 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    x.set(offsetX * strength);
    y.set(offsetY * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  ariaLabel?: string;
  index?: number;
}

/**
 * Interactive 3D perspective tilt card with dynamic cursor spotlight sheen.
 */
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  onClick,
  onKeyDown,
  ariaLabel,
  index = 0,
}) => {
  const cardRef = useRef<HTMLElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const rotateX = useSpring(useMotionValue(0), { stiffness: 260, damping: 24 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 260, damping: 24 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(px);
    mouseY.set(py);
    spotX.set(px * 100);
    spotY.set(py * 100);
    rotateX.set((0.5 - py) * 9);
    rotateY.set((px - 0.5) * 9);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    spotX.set(50);
    spotY.set(50);
  };

  const spotlightBg = useMotionTemplate`radial-gradient(380px circle at ${spotX}% ${spotY}%, rgba(199, 57, 30, 0.09), transparent 72%)`;

  return (
    <motion.article
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 36, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, y: 12 }}
      transition={{
        duration: 0.52,
        delay: Math.min(index * 0.07, 0.28),
        ease: EASE_SWISS,
      }}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1000,
        transformStyle: 'preserve-3d',
      }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.99 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      onKeyDown={onKeyDown}
      tabIndex={0}
      role="button"
      aria-label={ariaLabel}
      className={`relative ${className}`}
    >
      {/* Dynamic cursor-tracking warm vermilion sheen */}
      <motion.div
        style={{ background: spotlightBg }}
        className="pointer-events-none absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"
        aria-hidden="true"
      />
      {children}
    </motion.article>
  );
};

interface AnimatedMetricValueProps {
  value: string;
}

/**
 * Rolls numeric prefix smoothly from 0 to target when entering the viewport.
 */
export const AnimatedMetricValue: React.FC<AnimatedMetricValueProps> = ({ value }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

  const match = value.match(/^(\d+)(.*)$/);
  const targetNum = match ? parseInt(match[1], 10) : null;
  const suffix = match ? match[2] : '';

  const [displayNum, setDisplayNum] = useState<number>(targetNum ?? 0);

  useEffect(() => {
    if (!isInView || targetNum === null) return;
    const startVal = targetNum > 1000 ? targetNum - 26 : 0;
    const controls = animate(startVal, targetNum, {
      duration: 1.1,
      ease: EASE_SWISS,
      onUpdate: (latest) => setDisplayNum(Math.round(latest)),
    });
    return () => controls.stop();
  }, [isInView, targetNum]);

  if (targetNum === null) {
    return <span ref={ref}>{value}</span>;
  }

  return (
    <span ref={ref} className="tabular-nums">
      {displayNum}
      {suffix}
    </span>
  );
};
