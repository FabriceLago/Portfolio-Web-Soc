import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  FileText,
  Menu,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  BRAND_PALETTE,
  CV_FILE_PATH,
  EDUCATIONS,
  EXPERIENCES,
  INITIAL_PROJECTS,
  PROFILE,
  PROOF_METRICS,
  ProjectCategory,
  ProjectItem,
  SKILL_GROUPS,
} from './data/portfolioData';
import { HeroStudioPanel } from './components/HeroStudioPanel';
import { ProjectArtwork } from './components/ProjectArtwork';
import { ProjectModal } from './components/ProjectModal';
import { AddProjectModal } from './components/AddProjectModal';
import { CvModal } from './components/CvModal';
import { CybersecuritySection } from './components/CybersecuritySection';
import {
  AnimatedMetricValue,
  EASE_SWISS,
  Magnetic,
  SplitHeadline,
  TiltCard,
} from './components/MotionPrimitives';

const STORAGE_KEY = 'fabrice_lago_custom_projects_v1';

const CATEGORIES: ProjectCategory[] = [
  'Tous',
  'Cybersécurité',
  'Full-Stack',
  'UX/UI',
];

const MARQUEE_PHRASE =
  'bastionSOC · Cyberland · système d’identité · développement web · design ux/ui · angular & .net · cybersécurité soc l1 · liège, belgique · ';

export default function App() {
  const [customProjects, setCustomProjects] = useState<ProjectItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('Tous');
  const [openServiceIndex, setOpenServiceIndex] = useState<number>(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCvModalOpen, setIsCvModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState<'idle' | 'error' | 'sent'>('idle');
  const [contactError, setContactError] = useState('');

  // Scroll-linked motion refs
  const marqueeRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const cvBannerRef = useRef<HTMLDivElement>(null);

  // Page reading progress bar
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  // Scroll-driven horizontal marquee parallax shift
  const { scrollYProgress: marqueeProgress } = useScroll({
    target: marqueeRef,
    offset: ['start end', 'end start'],
  });
  const marqueeShiftX = useTransform(marqueeProgress, [0, 1], ['0%', '-18%']);

  // Scroll-driven vertical timeline draw progress
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });
  const smoothTimeline = useSpring(timelineProgress, {
    stiffness: 180,
    damping: 30,
  });

  // Scroll-driven parallax scale for the dark CV banner
  const { scrollYProgress: cvProgress } = useScroll({
    target: cvBannerRef,
    offset: ['start end', 'center center'],
  });
  const cvScale = useTransform(cvProgress, [0, 1], [0.95, 1]);
  const cvY = useTransform(cvProgress, [0, 1], [32, 0]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customProjects));
    } catch {
      // Ignore storage quota errors
    }
  }, [customProjects]);

  const allProjects = useMemo(
    () => [...customProjects, ...INITIAL_PROJECTS],
    [customProjects]
  );

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'Tous') return allProjects;
    return allProjects.filter((project) => project.category === activeCategory);
  }, [activeCategory, allProjects]);

  const handleAddProject = (project: ProjectItem) => {
    setCustomProjects((prev) => [project, ...prev]);
    setActiveCategory('Tous');
  };

  const handleRemoveCustomProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCustomProjects((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1800);
    } catch {
      setCopiedHex(null);
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactStatus('error');
      setContactError('Merci de compléter votre nom, votre adresse e-mail et votre message.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(contactEmail.trim())) {
      setContactStatus('error');
      setContactError('Veuillez indiquer une adresse e-mail valide.');
      return;
    }
    setContactError('');
    setContactStatus('sent');
  };

  const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    contactSubject.trim() || `Contact portfolio — ${contactName.trim()}`
  )}&body=${encodeURIComponent(
    `Bonjour Fabrice,\n\n${contactMessage.trim()}\n\nCordialement,\n${contactName.trim()} (${contactEmail.trim()})`
  )}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F5F3EF] text-[#060302]">
        {/* Sticky Top Bar — Strict 3-Zone Contract + Smooth Reading Rail */}
        <header className="sticky top-0 z-40 h-16 border-b border-[#DDD7CD] bg-[#F5F3EF]/95 backdrop-blur-md">
          <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-6">
            {/* Zone 1: Single-element Brand Wordmark */}
            <a
              href="#top"
              className="font-display text-lg font-bold tracking-tight text-[#060302] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C7391E]"
            >
              {PROFILE.fullName}
            </a>

            {/* Zone 2: 5 Clean Single-Line Nav Links */}
            <nav
              aria-label="Navigation principale"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-[#464C43]"
            >
              <a
                href="#identite"
                className="hover:text-[#060302] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Identité
              </a>
              <a
                href="#projets"
                className="hover:text-[#060302] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Projets
              </a>
              <a
                href="#cybersecurite"
                className="hover:text-[#060302] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Cybersécurité
              </a>
              <a
                href="#parcours"
                className="hover:text-[#060302] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Parcours
              </a>
              <a
                href="#cv"
                className="hover:text-[#060302] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                CV
              </a>
            </nav>

            {/* Zone 3: 1 Magnetic Primary Action */}
            <div className="flex items-center gap-3 shrink-0">
              <Magnetic strength={0.22} className="hidden sm:inline-block">
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center rounded-lg bg-[#C7391E] px-4 py-2 text-xs font-medium text-white hover:bg-[#57261B] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E]"
                >
                  Me contacter
                </a>
              </Magnetic>
              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="md:hidden flex h-10 w-10 items-center justify-center rounded-lg border border-[#DDD7CD] bg-white text-[#060302] hover:bg-[#EAE6DF] transition-colors"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Smooth Scroll Depth Progress Bar */}
          <motion.div
            style={{ scaleX: smoothProgress }}
            className="h-[2px] w-full origin-left bg-[#C7391E]"
            aria-hidden="true"
          />

          {/* Animated Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: EASE_SWISS }}
                className="md:hidden border-b border-[#DDD7CD] bg-white px-6 py-4 space-y-3"
              >
                <nav className="flex flex-col space-y-2.5 text-sm font-medium text-[#464C43]">
                  <a
                    href="#identite"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1 hover:text-[#C7391E]"
                  >
                    Identité
                  </a>
                  <a
                    href="#projets"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1 hover:text-[#C7391E]"
                  >
                    Projets
                  </a>
                  <a
                    href="#cybersecurite"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1 hover:text-[#C7391E]"
                  >
                    Cybersécurité
                  </a>
                  <a
                    href="#parcours"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1 hover:text-[#C7391E]"
                  >
                    Parcours
                  </a>
                  <a
                    href="#cv"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1 hover:text-[#C7391E]"
                  >
                    CV
                  </a>
                  <a
                    href="#contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="pt-2 text-[#C7391E] font-semibold"
                  >
                    Me contacter
                  </a>
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main id="top">
          {/* Cover Spread: Brand Book & Identity Hero */}
          <section className="mx-auto max-w-6xl px-6 pt-12 pb-16 sm:pt-16 lg:pt-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              {/* Left Column: Kinetic Split-Word Editorial Title Block */}
              <div className="lg:col-span-6 flex flex-col justify-between">
                <div>
                  <motion.p
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.55, ease: EASE_SWISS }}
                    className="text-sm font-medium text-[#464C43]"
                  >
                    <span className="text-[#C7391E]">Web · UX/UI · Cybersécurité SOC L1</span>
                    <span className="mx-2 text-[#B4AB9D]" aria-hidden="true">·</span>
                    Liège, Belgique
                  </motion.p>

                  <SplitHeadline
                    as="h1"
                    text="Systèmes web, design UX/UI & cybersécurité construits avec rigueur"
                    accentChar="."
                    delay={0.08}
                    className="mt-5 font-display font-bold tracking-tight text-[#060302] leading-[1.03]"
                    style={{
                      fontSize: 'clamp(2.35rem, 4.1vw, 3.65rem)',
                      textWrap: 'balance',
                    }}
                  />

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.36, ease: EASE_SWISS }}
                    className="mt-6 max-w-xl text-base leading-relaxed text-[#464C43]"
                  >
                    {PROFILE.heroIntro}
                  </motion.p>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.46, ease: EASE_SWISS }}
                  className="mt-8 flex flex-wrap items-center gap-4 pt-2"
                >
                  <Magnetic strength={0.25}>
                    <motion.a
                      href="#projets"
                      whileTap={{ scale: 0.97 }}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#C7391E] px-6 py-3 text-sm font-medium text-white hover:bg-[#57261B] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E]"
                    >
                      <span>Explorer les projets</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </motion.a>
                  </Magnetic>

                  <Magnetic strength={0.18}>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setIsCvModalOpen(true)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#D4CEC3] bg-white px-5 py-3 text-sm font-medium text-[#060302] hover:border-[#060302] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E]"
                    >
                      <FileText className="h-4 w-4 text-[#464C43]" />
                      <span>Consulter mon CV</span>
                    </motion.button>
                  </Magnetic>
                </motion.div>
              </div>

              {/* Right Column: Interactive Animated Brand Guidelines Cover Plate */}
              <div className="lg:col-span-6">
                <HeroStudioPanel />
              </div>
            </div>

            {/* Full-Width 4-Column Rolling Metric Proof Strip */}
            <div className="mt-14 border-y border-[#DDD7CD] py-8">
              <dl className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                {PROOF_METRICS.map((metric, idx) => (
                  <motion.div
                    key={metric.label}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{
                      duration: 0.55,
                      delay: idx * 0.08,
                      ease: EASE_SWISS,
                    }}
                  >
                    <dt className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#060302] font-mono tabular-nums">
                      <AnimatedMetricValue value={metric.value} />
                    </dt>
                    <dd className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#464C43]">
                      {metric.label}
                    </dd>
                  </motion.div>
                ))}
              </dl>
            </div>
          </section>

          {/* Chapter 01: Brand Identity System & Disciplines */}
          <section id="identite" className="border-y border-[#DDD7CD] bg-white scroll-mt-16">
            <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24 space-y-16">
              {/* Interactive Palette Guidelines Specimen with 3D Flip-Up Reveal */}
              <div>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="max-w-2xl">
                    <motion.p
                      initial={{ opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.45, ease: EASE_SWISS }}
                      className="font-mono text-xs text-[#C7391E]"
                    >
                      01. Identité & charte visuelle
                    </motion.p>
                    <SplitHeadline
                      as="h2"
                      text="Palette chromatique & architecture de design"
                      className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#060302]"
                      style={{ textWrap: 'balance' }}
                    />
                  </div>
                  <p className="text-xs text-[#464C43]">
                    Cliquez sur une teinte pour copier son code HEX
                  </p>
                </div>

                <div
                  className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
                  style={{ perspective: 900 }}
                >
                  {BRAND_PALETTE.map((swatch, idx) => {
                    const isCopied = copiedHex === swatch.hex;
                    return (
                      <motion.button
                        key={swatch.hex}
                        type="button"
                        onClick={() => handleCopyHex(swatch.hex)}
                        initial={{ opacity: 0, y: 34, rotateX: -24 }}
                        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.55,
                          delay: idx * 0.06,
                          ease: EASE_SWISS,
                        }}
                        whileHover={{
                          y: -8,
                          scale: 1.03,
                          transition: { type: 'spring', stiffness: 380, damping: 22 },
                        }}
                        whileTap={{ scale: 0.96 }}
                        className="group text-left rounded-xl border border-[#DDD7CD] overflow-hidden bg-[#FAF9F7] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E]"
                      >
                        <div
                          className="h-28 p-3.5 flex flex-col justify-between"
                          style={{ backgroundColor: swatch.hex }}
                        >
                          <motion.span
                            key={isCopied ? 'copied' : 'hex'}
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`font-mono text-[11px] tabular-nums inline-flex items-center gap-1 ${
                              swatch.lightText ? 'text-white/95' : 'text-[#060302]'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>Copié</span>
                              </>
                            ) : (
                              swatch.hex
                            )}
                          </motion.span>
                          <span
                            className={`font-mono text-[10px] tabular-nums ${
                              swatch.lightText ? 'text-white/65' : 'text-[#060302]/70'
                            }`}
                          >
                            CMJN {swatch.cmyk}
                          </span>
                        </div>
                        <div className="p-3 bg-white">
                          <p className="text-xs font-semibold text-[#060302]">{swatch.name}</p>
                          <p className="mt-0.5 text-[11px] leading-snug text-[#464C43] line-clamp-2">
                            {swatch.role}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Numbered Services & Expertise Guidelines Accordion */}
              <div className="pt-12 border-t border-[#E5E0D8] grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                <div className="lg:col-span-4">
                  <p className="font-mono text-xs text-[#C7391E]">Principes & savoir-faire</p>
                  <SplitHeadline
                    as="h3"
                    text="Du design d’interface à l’infrastructure fiable"
                    className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#060302]"
                    style={{ textWrap: 'balance' }}
                  />
                  <p className="mt-3 text-sm leading-relaxed text-[#464C43]">
                    Trois axes complémentaires pour concevoir, développer et sécuriser des produits web lisibles et durables.
                  </p>
                </div>

                <div className="lg:col-span-8 border-t border-[#E5E0D8] divide-y divide-[#E5E0D8]">
                  {SKILL_GROUPS.map((group, idx) => {
                    const isOpen = openServiceIndex === idx;
                    return (
                      <div key={group.title} className="py-5">
                        <button
                          type="button"
                          onClick={() => setOpenServiceIndex(isOpen ? -1 : idx)}
                          aria-expanded={isOpen}
                          className="w-full flex items-center justify-between gap-4 text-left group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C7391E]"
                        >
                          <div className="flex items-baseline gap-5">
                            <span className="font-mono text-sm tabular-nums text-[#C7391E]">
                              {group.number}
                            </span>
                            <motion.span
                              whileHover={{ x: 6 }}
                              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                              className="inline-block font-display text-xl sm:text-2xl font-bold tracking-tight text-[#060302] group-hover:text-[#C7391E] transition-colors"
                            >
                              {group.title}
                            </motion.span>
                          </div>
                          <motion.span
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                            className="shrink-0"
                          >
                            <ChevronDown
                              className={`h-5 w-5 transition-colors ${
                                isOpen ? 'text-[#C7391E]' : 'text-[#464C43]'
                              }`}
                            />
                          </motion.span>
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              key={`service-panel-${group.number}`}
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -8 }}
                              transition={{ duration: 0.3, ease: EASE_SWISS }}
                              className="mt-4 pl-0 sm:pl-11 space-y-4 overflow-hidden"
                            >
                              <p className="text-sm leading-relaxed text-[#464C43] max-w-2xl">
                                {group.description}
                              </p>
                              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 pt-2 text-sm text-[#060302]">
                                {group.items.map((item, itemIdx) => (
                                  <motion.li
                                    key={item}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{
                                      duration: 0.3,
                                      delay: itemIdx * 0.045,
                                      ease: EASE_SWISS,
                                    }}
                                    className="border-t border-[#EFECE6] pt-2.5 leading-snug"
                                  >
                                    {item}
                                  </motion.li>
                                ))}
                              </ul>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Chapter 02: Selected Web Applications — 3D Tilt & Layout-Animated Bento Grid */}
          <section id="projets" className="mx-auto max-w-6xl px-6 py-16 sm:py-24 scroll-mt-16">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="font-mono text-xs text-[#C7391E]">02. Applications & études de cas</p>
                <SplitHeadline
                  as="h2"
                  text="Projets web sélectionnés"
                  className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#060302]"
                  style={{ textWrap: 'balance' }}
                />
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#464C43]">
                  De bastionSOC et Cyberland aux applications métier terrain : survolez une carte pour explorer le relief 3D et cliquez pour ouvrir l’étude de cas.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Interactive Filter Controls with Shared-Element Sliding Indicator */}
                <div
                  role="tablist"
                  aria-label="Filtrer les projets par catégorie"
                  className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#EAE6DF] p-1"
                >
                  {CATEGORIES.map((category) => {
                    const isActive = activeCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveCategory(category)}
                        className={`relative px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E] ${
                          isActive ? 'text-white' : 'text-[#464C43] hover:text-[#060302]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="projectFilterActiveBg"
                            transition={{ type: 'spring', stiffness: 460, damping: 30 }}
                            className="absolute inset-0 rounded-md bg-[#060302]"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{category}</span>
                      </button>
                    );
                  })}
                </div>

                <Magnetic strength={0.2}>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setIsAddModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC3] bg-white px-3.5 py-2 text-xs font-medium text-[#060302] hover:border-[#C7391E] hover:text-[#C7391E] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Ajouter un projet</span>
                  </motion.button>
                </Magnetic>
              </div>
            </div>

            {/* Layout-Animated 3D Tilt Bento Grid */}
            {filteredProjects.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-[#DDD7CD] bg-white p-12 text-center">
                <p className="text-sm text-[#464C43]">
                  Aucun projet dans cette catégorie pour le moment.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveCategory('Tous')}
                  className="mt-4 inline-flex items-center rounded-lg bg-[#060302] px-4 py-2 text-xs font-medium text-white hover:bg-[#C7391E] transition-colors"
                >
                  Afficher tous les projets
                </button>
              </div>
            ) : (
              <motion.div
                layout
                className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                <AnimatePresence mode="popLayout">
                  {filteredProjects.map((project, index) => {
                    const isFeaturedCard =
                      activeCategory === 'Tous' && index === 0 && project.featured;
                    const isCustom = project.id.startsWith('custom-');

                    return (
                      <TiltCard
                        key={project.id}
                        index={index}
                        onClick={() => setSelectedProject(project)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedProject(project);
                          }
                        }}
                        ariaLabel={`Ouvrir l’étude de cas : ${project.title}`}
                        className={`group cursor-pointer rounded-2xl border border-[#DDD7CD] bg-white overflow-hidden flex flex-col justify-between transition-shadow duration-300 hover:border-[#B4AB9D] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E] ${
                          isFeaturedCard ? 'md:col-span-2' : 'col-span-1'
                        }`}
                      >
                        {/* Visual Media Frame */}
                        <div
                          className={`w-full border-b border-[#E5E0D8] overflow-hidden ${
                            isFeaturedCard ? 'h-64 sm:h-80' : 'h-56 sm:h-60'
                          }`}
                        >
                          <ProjectArtwork
                            visualKey={project.visualKey}
                            title={project.title}
                            imageUrl={project.imageUrl}
                            imageAlt={project.imageAlt}
                            compact={!isFeaturedCard}
                          />
                        </div>

                        {/* Clean Unboxed Card Body */}
                        <div className="p-6 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs text-[#464C43]">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-medium text-[#C7391E]">
                                  {project.category}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">{project.year}</span>
                              </div>
                              {isCustom && (
                                <button
                                  type="button"
                                  onClick={(e) => handleRemoveCustomProject(project.id, e)}
                                  aria-label={`Supprimer ${project.title}`}
                                  className="relative z-20 inline-flex items-center gap-1 text-xs text-[#8A8276] hover:text-[#C7391E] transition-colors"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Retirer</span>
                                </button>
                              )}
                            </div>

                            <h3 className="mt-2.5 font-display text-lg sm:text-xl font-bold tracking-tight text-[#060302] group-hover:text-[#C7391E] transition-colors">
                              {project.title}
                            </h3>

                            <p className="mt-2.5 text-sm leading-relaxed text-[#464C43] line-clamp-3">
                              {project.summary}
                            </p>
                          </div>

                          <div className="mt-6 pt-4 border-t border-[#EFECE6] flex items-center justify-between gap-4 text-xs">
                            <span className="text-[#6B665D] truncate">
                              {project.stack.slice(0, 3).join(' · ')}
                            </span>
                            <span className="inline-flex items-center gap-1 font-medium text-[#060302] group-hover:text-[#C7391E] transition-colors whitespace-nowrap shrink-0">
                              <span>Étude de cas</span>
                              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
                            </span>
                          </div>
                        </div>
                      </TiltCard>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </section>

          {/* Scroll-Driven Kinetic Editorial Marquee Ribbon */}
          <div
            ref={marqueeRef}
            className="border-t border-[#2A2320] bg-[#060302] py-5 overflow-hidden select-none"
            aria-hidden="true"
          >
            <motion.div
              style={{ x: marqueeShiftX }}
              className="will-change-transform"
            >
              <div className="animate-marquee font-display text-sm font-semibold tracking-wide text-[#B4AB9D]">
                <span className="pr-2">{MARQUEE_PHRASE.repeat(3)}</span>
                <span className="pr-2">{MARQUEE_PHRASE.repeat(3)}</span>
              </div>
            </motion.div>
          </div>

          {/* Chapter 03: Dedicated Interactive Cybersecurity & SOC L1 Spread */}
          <CybersecuritySection />

          {/* Chapter 04: Parcours with Scroll-Drawing Timeline Rail */}
          <section id="parcours" className="bg-white scroll-mt-16">
            <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
              <div className="max-w-2xl">
                <p className="font-mono text-xs text-[#C7391E]">04. Parcours & qualifications</p>
                <SplitHeadline
                  as="h2"
                  text="Un socle technique forgé sur le terrain et actualisé en continu"
                  className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#060302]"
                  style={{ textWrap: 'balance' }}
                />
              </div>

              <div
                ref={timelineRef}
                className="relative mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14"
              >
                {/* Left Column: Expérience professionnelle with scroll-drawn vertical rail */}
                <div className="lg:col-span-7">
                  <h3 className="font-display text-lg font-bold tracking-tight text-[#060302] pb-4 border-b border-[#DDD7CD]">
                    Expérience professionnelle
                  </h3>

                  <div className="relative pl-6 sm:pl-8 mt-2">
                    {/* Track + Scroll-Drawn Vermilion Progress Rail */}
                    <div
                      className="absolute left-0 top-4 bottom-4 w-[1px] bg-[#E5E0D8]"
                      aria-hidden="true"
                    />
                    <motion.div
                      style={{ scaleY: smoothTimeline }}
                      className="absolute left-0 top-4 bottom-4 w-[2px] origin-top bg-[#C7391E]"
                      aria-hidden="true"
                    />

                    <div className="divide-y divide-[#E5E0D8]">
                      {EXPERIENCES.map((exp, idx) => (
                        <motion.div
                          key={`${exp.company}-${exp.period}`}
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.25 }}
                          transition={{
                            duration: 0.55,
                            delay: idx * 0.09,
                            ease: EASE_SWISS,
                          }}
                          className="py-6"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="font-display text-base sm:text-lg font-bold text-[#060302]">
                              {exp.role}
                            </h4>
                            <span className="font-mono text-xs tabular-nums text-[#C7391E]">
                              {exp.period}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-[#464C43]">
                            {exp.company} · {exp.location}
                          </p>
                          <ul className="mt-3.5 space-y-2 text-sm leading-relaxed text-[#464C43] list-disc pl-5">
                            {exp.highlights.map((line, i) => (
                              <li key={i}>{line}</li>
                            ))}
                          </ul>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column: Formations & Certifications */}
                <div className="lg:col-span-5">
                  <h3 className="font-display text-lg font-bold tracking-tight text-[#060302] pb-4 border-b border-[#DDD7CD]">
                    Formation & certifications
                  </h3>

                  <div className="divide-y divide-[#E5E0D8]">
                    {EDUCATIONS.map((edu, idx) => (
                      <motion.div
                        key={`${edu.title}-${edu.period}`}
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{
                          duration: 0.5,
                          delay: idx * 0.06,
                          ease: EASE_SWISS,
                        }}
                        whileHover={{ x: 5 }}
                        className="py-5 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-3 text-xs text-[#464C43]">
                          <span className="font-medium text-[#57261B]">{edu.category}</span>
                          <span className="font-mono tabular-nums">{edu.period}</span>
                        </div>
                        <h4 className="mt-1.5 text-sm sm:text-base font-semibold text-[#060302] leading-snug">
                          {edu.title}
                        </h4>
                        <p className="mt-1 text-xs sm:text-sm text-[#464C43]">
                          {edu.institution}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chapter 05: Scroll-Parallax Official CV Dark Ink Spread */}
              <motion.div
                id="cv"
                ref={cvBannerRef}
                style={{ scale: cvScale, y: cvY }}
                className="mt-16 rounded-2xl bg-[#060302] text-white p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 scroll-mt-24 will-change-transform"
              >
                <div className="max-w-2xl">
                  <p className="font-mono text-xs text-[#B4AB9D]">
                    05. Curriculum Vitae · Document officiel PDF
                  </p>
                  <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    Consultez ou téléchargez mon CV complet
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#D8D2C7]">
                    Retrouvez le détail de mes 19 années d’expérience IT et réseaux, mes formations IFAPME et Technofutur TIC, ainsi que mes certifications Google et Microsoft 2026.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Magnetic strength={0.2}>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setIsCvModalOpen(true)}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-transparent px-5 py-3 text-sm font-medium text-white hover:bg-white hover:text-[#060302] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <FileText className="h-4 w-4" />
                      <span>Ouvrir l’aperçu</span>
                    </motion.button>
                  </Magnetic>
                  <Magnetic strength={0.25}>
                    <motion.a
                      href={CV_FILE_PATH}
                      download="CV_Fabrice_Lago.pdf"
                      whileTap={{ scale: 0.97 }}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#C7391E] px-5 py-3 text-sm font-medium text-white hover:bg-[#57261B] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E]"
                    >
                      <Download className="h-4 w-4" />
                      <span>Télécharger le PDF</span>
                    </motion.a>
                  </Magnetic>
                </div>
              </motion.div>
            </div>
          </section>

          {/* Chapter 06: Contact & Disponibilité */}
          <section id="contact" className="border-t border-[#DDD7CD] bg-[#F5F3EF] scroll-mt-16">
            <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                {/* Left Info Column */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.55, ease: EASE_SWISS }}
                  className="lg:col-span-5 space-y-6"
                >
                  <div>
                    <p className="font-mono text-xs text-[#C7391E]">06. Contact</p>
                    <SplitHeadline
                      as="h2"
                      text="Parlons de votre projet web ou d’une collaboration"
                      accentChar="."
                      className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#060302]"
                      style={{ textWrap: 'balance' }}
                    />
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#464C43]">
                      Disponible pour échanger autour d’un poste en développement web / UX/UI, d’une mission freelance ou d’une opportunité IT & cybersécurité en Belgique.
                    </p>
                  </div>

                  <dl className="divide-y divide-[#DDD7CD] border-y border-[#DDD7CD] text-sm">
                    <div className="py-4 flex items-center justify-between gap-4">
                      <div>
                        <dt className="text-xs text-[#6B665D]">E-mail</dt>
                        <dd className="mt-0.5 font-medium text-[#060302]">
                          <a
                            href={`mailto:${PROFILE.email}`}
                            className="hover:text-[#C7391E] transition-colors"
                          >
                            {PROFILE.email}
                          </a>
                        </dd>
                      </div>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleCopyEmail}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC3] bg-white px-3 py-1.5 text-xs font-medium text-[#060302] hover:border-[#060302] transition-colors whitespace-nowrap shrink-0"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#40A84A]" />
                            <span>Copié</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copier</span>
                          </>
                        )}
                      </motion.button>
                    </div>

                    <div className="py-4">
                      <dt className="text-xs text-[#6B665D]">Téléphone</dt>
                      <dd className="mt-0.5 font-mono tabular-nums font-medium text-[#060302]">
                        <a
                          href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                          className="hover:text-[#C7391E] transition-colors"
                        >
                          {PROFILE.phone}
                        </a>
                      </dd>
                    </div>

                    <div className="py-4">
                      <dt className="text-xs text-[#6B665D]">Localisation</dt>
                      <dd className="mt-0.5 font-medium text-[#060302]">{PROFILE.address}</dd>
                    </div>

                    <div className="py-4">
                      <dt className="text-xs text-[#6B665D]">Langues & mobilité</dt>
                      <dd className="mt-0.5 text-[#464C43]">{PROFILE.languages}</dd>
                      <dd className="mt-1 text-xs text-[#6B665D]">{PROFILE.mobility}</dd>
                    </div>
                  </dl>
                </motion.div>

                {/* Right Interactive Contact Form */}
                <motion.div
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6, delay: 0.1, ease: EASE_SWISS }}
                  className="lg:col-span-7"
                >
                  <div className="rounded-2xl border border-[#DDD7CD] bg-white p-6 sm:p-8">
                    <AnimatePresence mode="wait">
                      {contactStatus === 'sent' ? (
                        <motion.div
                          key="contact-sent"
                          initial={{ opacity: 0, scale: 0.96, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.3, ease: EASE_SWISS }}
                          className="py-6 space-y-4"
                        >
                          <p className="font-mono text-xs text-[#40A84A]">Message prêt</p>
                          <h3 className="font-display text-2xl font-bold text-[#060302]">
                            Merci {contactName}, votre message a bien été préparé.
                          </h3>
                          <p className="text-sm leading-relaxed text-[#464C43]">
                            Vous pouvez l’envoyer directement via votre messagerie habituelle ou réinitialiser le formulaire pour rédiger un autre message.
                          </p>
                          <div className="pt-2 flex flex-wrap items-center gap-3">
                            <Magnetic strength={0.22}>
                              <motion.a
                                href={mailtoHref}
                                whileTap={{ scale: 0.97 }}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#C7391E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#57261B] transition-colors whitespace-nowrap shrink-0"
                              >
                                <span>Ouvrir dans ma messagerie</span>
                                <ArrowRight className="h-4 w-4" />
                              </motion.a>
                            </Magnetic>
                            <button
                              type="button"
                              onClick={() => {
                                setContactStatus('idle');
                                setContactName('');
                                setContactEmail('');
                                setContactSubject('');
                                setContactMessage('');
                              }}
                              className="rounded-lg border border-[#D4CEC3] bg-white px-4 py-2.5 text-sm font-medium text-[#060302] hover:border-[#060302] transition-colors whitespace-nowrap shrink-0"
                            >
                              Nouveau message
                            </button>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.form
                          key="contact-form"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          onSubmit={handleContactSubmit}
                          className="space-y-5"
                          noValidate
                        >
                          <h3 className="font-display text-xl font-bold tracking-tight text-[#060302]">
                            Envoyer un message
                          </h3>

                          {contactStatus === 'error' && contactError && (
                            <motion.p
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: [0, -6, 6, -3, 3, 0] }}
                              transition={{ duration: 0.4 }}
                              role="alert"
                              className="rounded-lg border border-[#C7391E]/30 bg-[#C7391E]/10 px-4 py-3 text-xs font-medium text-[#57261B]"
                            >
                              {contactError}
                            </motion.p>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label
                                htmlFor="contact-name"
                                className="block text-xs font-medium text-[#464C43]"
                              >
                                Nom complet
                              </label>
                              <input
                                id="contact-name"
                                type="text"
                                required
                                value={contactName}
                                onChange={(e) => setContactName(e.target.value)}
                                placeholder="Votre nom"
                                className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] placeholder:text-[#8A8276] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="contact-email"
                                className="block text-xs font-medium text-[#464C43]"
                              >
                                Adresse e-mail
                              </label>
                              <input
                                id="contact-email"
                                type="email"
                                required
                                value={contactEmail}
                                onChange={(e) => setContactEmail(e.target.value)}
                                placeholder="nom@entreprise.be"
                                className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] placeholder:text-[#8A8276] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="contact-subject"
                              className="block text-xs font-medium text-[#464C43]"
                            >
                              Objet
                            </label>
                            <input
                              id="contact-subject"
                              type="text"
                              value={contactSubject}
                              onChange={(e) => setContactSubject(e.target.value)}
                              placeholder="Ex. Projet web, poste développeur ou entretien"
                              className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] placeholder:text-[#8A8276] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="contact-message"
                              className="block text-xs font-medium text-[#464C43]"
                            >
                              Message
                            </label>
                            <textarea
                              id="contact-message"
                              required
                              rows={4}
                              value={contactMessage}
                              onChange={(e) => setContactMessage(e.target.value)}
                              placeholder="Présentez brièvement votre besoin, votre équipe ou vos coordonnées..."
                              className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] placeholder:text-[#8A8276] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                            <p className="text-xs text-[#6B665D]">
                              Réponse directe à {PROFILE.email}
                            </p>
                            <Magnetic strength={0.22}>
                              <motion.button
                                type="submit"
                                whileTap={{ scale: 0.97 }}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#C7391E] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#57261B] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E]"
                              >
                                <span>Préparer le message</span>
                                <ArrowRight className="h-4 w-4" />
                              </motion.button>
                            </Magnetic>
                          </div>
                        </motion.form>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>
        </main>

        {/* Brand Book Colophon Footer */}
        <footer className="bg-[#060302] text-[#B4AB9D]">
          <div className="mx-auto max-w-6xl px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
            <p>
              © {new Date().getFullYear()} {PROFILE.fullName} — Liège, Belgique
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <a href="#identite" className="hover:text-white transition-colors">
                Identité
              </a>
              <a href="#projets" className="hover:text-white transition-colors">
                Projets
              </a>
              <a href="#cybersecurite" className="hover:text-white transition-colors">
                Cybersécurité
              </a>
              <a href="#parcours" className="hover:text-white transition-colors">
                Parcours
              </a>
              <a
                href={CV_FILE_PATH}
                download="CV_Fabrice_Lago.pdf"
                className="text-white hover:text-[#C7391E] transition-colors"
              >
                Télécharger le CV (PDF)
              </a>
            </div>
          </div>
        </footer>

        {/* Interactive Modals with AnimatePresence */}
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
        <AddProjectModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddProject}
        />
        <CvModal
          isOpen={isCvModalOpen}
          onClose={() => setIsCvModalOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
