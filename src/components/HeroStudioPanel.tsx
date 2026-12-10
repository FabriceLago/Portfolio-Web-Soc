import React, { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'motion/react';
import { HERO_ATELIER_IMAGE } from '../data/portfolioData';
import { Language } from '../i18n/translations';
import { EASE_SWISS } from './MotionPrimitives';

type PlateMode = 'atelier' | 'monogram' | 'typography';

interface HeroStudioPanelProps {
  lang?: Language;
}

export const HeroStudioPanel: React.FC<HeroStudioPanelProps> = ({ lang = 'fr' }) => {
  const isEn = lang === 'en';
  const [activePlate, setActivePlate] = useState<PlateMode>('atelier');
  const [imageError, setImageError] = useState(false);

  const plates: { id: PlateMode; label: string }[] = [
    { id: 'atelier', label: isEn ? '01. My desk' : '01. L’atelier' },
    { id: 'monogram', label: isEn ? '02. Monogram' : '02. Monogramme' },
    { id: 'typography', label: isEn ? '03. Type' : '03. Typographie' },
  ];

  const stageRef = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const letterX = useSpring(rawX, { stiffness: 180, damping: 20 });
  const letterY = useSpring(rawY, { stiffness: 180, damping: 20 });
  const ringX = useSpring(rawX, { stiffness: 120, damping: 24 });
  const ringY = useSpring(rawY, { stiffness: 120, damping: 24 });

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * 22);
    rawY.set(ny * 16);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.16, ease: EASE_SWISS }}
      className="h-full min-h-[430px] rounded-2xl border border-[#DDD7CD] bg-white overflow-hidden flex flex-col justify-between shadow-sm"
    >
      {/* Top Plate Header & Switcher with Shared-Element Spring Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] px-5 py-3.5 bg-[#FAF9F7]">
        <span className="text-xs font-medium text-[#464C43]">
          {isEn ? 'From Liège · In the workshop' : 'Depuis Liège · Dans mon atelier'}
        </span>

        <div
          role="tablist"
          aria-label={isEn ? 'Portfolio visual plates' : 'Planches du portfolio'}
          className="inline-flex items-center gap-1 rounded-lg bg-[#EAE6DF] p-1"
        >
          {plates.map((plate) => {
            const isSelected = activePlate === plate.id;
            return (
              <button
                key={plate.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActivePlate(plate.id)}
                className={`relative px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E] ${
                  isSelected ? 'text-white' : 'text-[#464C43] hover:text-[#060302]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="heroPlateActiveBg"
                    transition={{ type: 'spring', stiffness: 460, damping: 30 }}
                    className="absolute inset-0 rounded-md bg-[#060302]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{plate.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Plate Area */}
      <div
        ref={stageRef}
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
        className="flex-1 flex flex-col relative overflow-hidden"
      >
        <AnimatePresence mode="wait">
          {activePlate === 'atelier' && (
            <motion.div
              key="atelier"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.45, ease: EASE_SWISS }}
              className="relative flex-1 bg-[#2A2320] overflow-hidden flex flex-col justify-end min-h-[360px]"
            >
              {!imageError ? (
                <img
                  src={HERO_ATELIER_IMAGE}
                  alt={
                    isEn
                      ? 'Fabrice Lago workspace in Liège with UX sketchbook, coffee mug, laptop, and network patch cable'
                      : 'Bureau de travail de Fabrice Lago à Liège : carnet de croquis UX, café chaud, ordinateur et câble réseau'
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 bg-[#57261B]" />
              )}

              {/* Measured warm contrast scrim for readable human caption */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060302]/90 via-[#060302]/40 to-transparent"
              />

              <div className="relative z-10 p-6 sm:p-7 text-white space-y-3">
                <p className="text-sm sm:text-base font-medium leading-relaxed text-[#FAF9F7] max-w-md">
                  {isEn
                    ? '“A cup of coffee, a paper sketchbook for user flows, and a network patch cord never far away—this is where my projects come to life.”'
                    : '« Un café chaud, un carnet pour dessiner l’écran à la main et un câble réseau jamais bien loin — c’est ici que prennent forme mes projets. »'}
                </p>
                <div className="pt-3 border-t border-white/20 flex flex-wrap items-center justify-between gap-2 text-xs text-[#D8D2C7]">
                  <span>
                    {isEn
                      ? 'Right now: IFAPME UX/UI & Microsoft Sentinel labs'
                      : 'En ce moment : IFAPME UX/UI & labs Microsoft Sentinel'}
                  </span>
                  <span className="font-mono text-white">Flémalle · Liège</span>
                </div>
              </div>
            </motion.div>
          )}

          {activePlate === 'monogram' && (
            <motion.div
              key="monogram"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.36, ease: EASE_SWISS }}
              className="relative flex-1 bg-[#060302] text-white p-7 sm:p-9 flex flex-col justify-between overflow-hidden"
            >
              {/* Sweeping Swiss architectural alignment guide */}
              <motion.div
                aria-hidden="true"
                initial={{ y: '-10%', opacity: 0 }}
                animate={{ y: ['0%', '100%', '0%'], opacity: [0.15, 0.55, 0.15] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C7391E] to-transparent"
              />

              {/* Animated Swiss Construction Grid & Interactive 3D Parallax Monogram */}
              <svg
                viewBox="0 0 400 260"
                className="w-full h-56 sm:h-60 mx-auto overflow-visible"
                role="img"
                aria-label="Grille de construction géométrique animée du monogramme Fabrice Lago"
              >
                {/* Vertical Grid Hairlines */}
                {[40, 80, 120, 160, 200, 240, 280, 320, 360].map((x, idx) => (
                  <motion.line
                    key={`vx-${x}`}
                    x1={x}
                    y1="10"
                    x2={x}
                    y2="250"
                    stroke="#FFFFFF"
                    strokeOpacity="0.1"
                    strokeWidth="1"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.65, delay: idx * 0.035, ease: EASE_SWISS }}
                  />
                ))}

                {/* Horizontal Grid Hairlines */}
                {[30, 70, 110, 150, 190, 230].map((y, idx) => (
                  <motion.line
                    key={`hy-${y}`}
                    x1="20"
                    y1={y}
                    x2="380"
                    y2={y}
                    stroke="#FFFFFF"
                    strokeOpacity="0.1"
                    strokeWidth="1"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.65, delay: 0.12 + idx * 0.035, ease: EASE_SWISS }}
                  />
                ))}

                {/* Continuously Orbiting Proportion Rings with Cursor Parallax */}
                <motion.g style={{ x: ringX, y: ringY }}>
                  <motion.circle
                    cx="200"
                    cy="130"
                    r="92"
                    fill="none"
                    stroke="#B4AB9D"
                    strokeOpacity="0.35"
                    strokeDasharray="6 6"
                    strokeWidth="1"
                    style={{ originX: '200px', originY: '130px' }}
                    initial={{ scale: 0.75, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1, rotate: 360 }}
                    transition={{
                      scale: { duration: 0.8, ease: EASE_SWISS },
                      opacity: { duration: 0.6 },
                      rotate: { duration: 30, repeat: Infinity, ease: 'linear' },
                    }}
                  />
                  <motion.circle
                    cx="200"
                    cy="130"
                    r="54"
                    fill="none"
                    stroke="#C7391E"
                    strokeOpacity="0.65"
                    strokeDasharray="18 8"
                    strokeWidth="1.2"
                    style={{ originX: '200px', originY: '130px' }}
                    initial={{ scale: 0.65, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1, rotate: -360 }}
                    transition={{
                      scale: { duration: 0.75, delay: 0.12, ease: EASE_SWISS },
                      opacity: { duration: 0.5, delay: 0.12 },
                      rotate: { duration: 20, repeat: Infinity, ease: 'linear' },
                    }}
                  />
                </motion.g>

                {/* Foreground Geometric F + L Letterforms tracking cursor smoothly */}
                <motion.g style={{ x: letterX, y: letterY }}>
                  <motion.path
                    d="M118 68 H192 V94 H146 V120 H184 V144 H146 V192 H118 Z"
                    fill="#FFFFFF"
                    initial={{ opacity: 0, x: -24, scale: 0.92 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.22, ease: EASE_SWISS }}
                  />
                  <motion.path
                    d="M210 68 H238 V166 H286 V192 H210 Z"
                    fill="#C7391E"
                    initial={{ opacity: 0, x: 24, scale: 0.92 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.3, ease: EASE_SWISS }}
                  />
                </motion.g>

                {/* Alignment markers */}
                <motion.path
                  d="M110 68 H100 M294 192 H304"
                  stroke="#B4AB9D"
                  strokeWidth="1.4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.5 }}
                />
                <motion.text
                  x="118"
                  y="224"
                  fill="#B4AB9D"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.52 }}
                >
                  1:1.618 · GRILLE MODULAIRE 8X · INTERACTIF
                </motion.text>
              </svg>

              <div className="mt-4 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#B4AB9D]">Système visuel · Web & UX/UI</span>
                <span className="font-mono tabular-nums text-white">
                  #060302 · #C7391E · #B4AB9D
                </span>
              </div>
            </motion.div>
          )}

          {activePlate === 'typography' && (
            <motion.div
              key="typography"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.36, ease: EASE_SWISS }}
              className="flex-1 bg-white p-7 sm:p-9 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-6 border-b border-[#E5E0D8] pb-6">
                <div>
                  <p className="font-mono text-[11px] text-[#C7391E]">Police d’affichage</p>
                  <motion.p
                    initial={{ opacity: 0, y: 24, rotate: -3 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ duration: 0.55, delay: 0.08, ease: EASE_SWISS }}
                    className="mt-1 font-display text-6xl sm:text-7xl font-bold tracking-tight text-[#060302] leading-none"
                  >
                    Aa
                  </motion.p>
                </div>
                <motion.div
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.14, ease: EASE_SWISS }}
                  className="text-right space-y-1"
                >
                  <p className="font-display text-base font-bold text-[#060302]">
                    Bricolage Grotesque
                  </p>
                  <p className="text-xs text-[#464C43]">Titres & repères d’architecture</p>
                  <p className="font-mono text-[11px] tabular-nums text-[#8A8276]">
                    600 SemiBold · 700 Bold
                  </p>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2, ease: EASE_SWISS }}
                className="py-5 space-y-3 border-b border-[#E5E0D8]"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-semibold text-[#060302]">Plus Jakarta Sans</span>
                  <span className="font-mono text-[11px] text-[#464C43]">Corps de texte · 15–16px</span>
                </div>
                <p className="text-sm leading-relaxed text-[#464C43]">
                  Lisibilité éditoriale, hiérarchie claire et rigueur suisse appliquées au développement d’applications web modernes.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.28 }}
                className="pt-4 flex items-center justify-between text-xs"
              >
                <span className="font-mono text-[#060302]">IBM Plex Mono · 0123456789</span>
                <span className="text-[#464C43]">Données tabulaires & code</span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
