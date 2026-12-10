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
  ArrowUpRight,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  Command,
  Copy,
  Download,
  FileText,
  Link2,
  Lock,
  Menu,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  BRAND_PALETTE,
  CV_FILE_PATH,
  DEFAULT_SOCIAL_LINKS,
  EDUCATIONS,
  EXPERIENCES,
  INITIAL_PROJECTS,
  PROFILE,
  ProjectCategory,
  ProjectItem,
  RecommendationItem,
  SKILL_GROUPS,
  SocialLinksConfig,
} from './data/portfolioData';
import { HeroStudioPanel } from './components/HeroStudioPanel';
import { ProjectArtwork } from './components/ProjectArtwork';
import { ProjectLinkOverride, ProjectModal } from './components/ProjectModal';
import { AddProjectModal } from './components/AddProjectModal';
import { CvModal } from './components/CvModal';
import { CybersecuritySection } from './components/CybersecuritySection';
import { RecruiterClientSection } from './components/RecruiterClientSection';
import { SocialLinksModal } from './components/SocialLinksModal';
import { ContactBookingCard, ContactMode } from './components/ContactBookingCard';
import { InteractiveToolsSection } from './components/InteractiveToolsSection';
import { RecruiterBriefModal } from './components/RecruiterBriefModal';
import { BeforeAfterShowcase } from './components/BeforeAfterShowcase';
import { CommandItem, CommandPalette } from './components/CommandPalette';
import { ProcessAndFaqSection } from './components/ProcessAndFaqSection';
import { AboutStorySection } from './components/AboutStorySection';
import { AdminSecurityModal } from './components/AdminSecurityModal';
import { Language, UI_COPY } from './i18n/translations';
import {
  AnimatedMetricValue,
  EASE_SWISS,
  Magnetic,
  SplitHeadline,
  TiltCard,
} from './components/MotionPrimitives';
import {
  AuthStatus,
  createAdminProject,
  createAdminRecommendation,
  deleteAdminPortrait,
  deleteAdminProject,
  deleteAdminRecommendation,
  fetchAuthStatus,
  fetchPortfolioData,
  saveAdminProjectLinks,
  saveAdminSocialLinks,
  uploadAdminPortrait,
} from './services/apiClient';
import { sanitizeExternalUrl, sanitizePortraitSrc } from './utils/urlSecurity';

const LANGUAGE_KEY = 'fabrice_lago_lang_v1';
const ALLOWED_PORTRAIT_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PORTRAIT_BYTES = 2 * 1024 * 1024;

const CATEGORIES: ProjectCategory[] = [
  'Tous',
  'Cybersécurité',
  'Full-Stack',
  'UX/UI',
];

const MARQUEE_PHRASE =
  'fabrice lago · liège, belgique · 19 ans sur le terrain · développement web & ux/ui · cybersécurité soc l1 · interlocuteur direct · disponible pour un café ou une visio · ';

export default function App() {
  const [customProjects, setCustomProjects] = useState<ProjectItem[]>([]);
  const [projectLinkOverrides, setProjectLinkOverrides] = useState<
    Record<string, ProjectLinkOverride>
  >({});
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLinksConfig>(DEFAULT_SOCIAL_LINKS);
  const [portraitUrl, setPortraitUrl] = useState<string>('');
  const [portraitError, setPortraitError] = useState<string>('');

  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    configured: false,
    envOverride: false,
    authenticated: false,
    email: null,
    csrfToken: null,
  });
  const isAdmin = authStatus.authenticated;

  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_KEY);
      return saved === 'en' ? 'en' : 'fr';
    } catch {
      return 'fr';
    }
  });

  const copy = UI_COPY[lang];

  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('Tous');
  const [openServiceIndex, setOpenServiceIndex] = useState<number>(0);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCvModalOpen, setIsCvModalOpen] = useState(false);
  const [isBriefModalOpen, setIsBriefModalOpen] = useState(false);
  const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [showFloatingDock, setShowFloatingDock] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const portraitInputRef = useRef<HTMLInputElement>(null);

  // Contact & booking coordination state
  const [contactMode, setContactMode] = useState<ContactMode>('message');
  const [contactSubject, setContactSubject] = useState('');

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

  // Dynamic canonical & og:url SEO synchronization
  useEffect(() => {
    const url = window.location.origin + window.location.pathname;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);

    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', url);
  }, []);

  // Load persisted portfolio data and authentication state from hardened server API
  useEffect(() => {
    let active = true;
    fetchPortfolioData()
      .then((data) => {
        if (!active) return;
        setCustomProjects(data.customProjects || []);
        setProjectLinkOverrides(data.projectLinks || {});
        setRecommendations(data.recommendations || []);
        setSocialLinks({ ...DEFAULT_SOCIAL_LINKS, ...(data.socialLinks || {}) });
        setPortraitUrl(sanitizePortraitSrc(data.portraitUrl));
      })
      .catch(() => {
        // Keep static initial data if server is momentarily unavailable
      });

    fetchAuthStatus()
      .then((status) => {
        if (active) setAuthStatus(status);
      })
      .catch(() => {
        // Default unauthenticated
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANGUAGE_KEY, lang);
    } catch {
      // Ignore storage quota errors
    }
  }, [lang]);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Scroll-triggered discreet floating action dock (hidden in hero & contact)
  useEffect(() => {
    const onScroll = () => {
      const contactEl = document.getElementById('contact');
      const contactTop = contactEl ? contactEl.getBoundingClientRect().top : Infinity;
      const pastHero = window.scrollY > 560;
      const beforeContact = contactTop > window.innerHeight * 0.72;
      setShowFloatingDock(pastHero && beforeContact);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const allProjects = useMemo(
    () =>
      [...customProjects, ...INITIAL_PROJECTS].map((project) => {
        const override = projectLinkOverrides[project.id];
        if (!override) return project;
        return {
          ...project,
          liveUrl: override.liveUrl ?? project.liveUrl,
          repoUrl: override.repoUrl ?? project.repoUrl,
        };
      }),
    [customProjects, projectLinkOverrides]
  );

  const selectedProject = useMemo(
    () => allProjects.find((p) => p.id === selectedProjectId) ?? null,
    [allProjects, selectedProjectId]
  );

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'Tous') return allProjects;
    return allProjects.filter((project) => project.category === activeCategory);
  }, [activeCategory, allProjects]);

  const handleAddProject = async (project: ProjectItem) => {
    const saved = await createAdminProject({
      title: project.title,
      category: project.category,
      year: project.year,
      role: project.role,
      summary: project.summary,
      stack: project.stack,
      liveUrl: project.liveUrl,
      repoUrl: project.repoUrl,
    });
    setCustomProjects((prev) => [saved, ...prev]);
    setActiveCategory('Tous');
  };

  const handleRemoveCustomProject = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteAdminProject(id);
      setCustomProjects((prev) => prev.filter((item) => item.id !== id));
    } catch {
      // Ignore if session expired
    }
  };

  const handleSaveProjectLinks = async (projectId: string, links: ProjectLinkOverride) => {
    const saved = await saveAdminProjectLinks(projectId, links);
    setProjectLinkOverrides((prev) => ({
      ...prev,
      [projectId]: saved,
    }));
  };

  const handleAddRecommendation = async (item: RecommendationItem) => {
    const saved = await createAdminRecommendation({
      author: item.author,
      role: item.role,
      context: item.context,
      quote: item.quote,
    });
    setRecommendations((prev) => [saved, ...prev]);
  };

  const handleRemoveRecommendation = async (id: string) => {
    await deleteAdminRecommendation(id);
    setRecommendations((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSaveSocialLinks = async (links: SocialLinksConfig) => {
    const saved = await saveAdminSocialLinks(links);
    setSocialLinks(saved);
  };

  const handleSelectOfferCta = (subject: string, openBooking = false) => {
    setContactSubject(subject);
    setContactMode(openBooking ? 'booking' : 'message');
    const target = document.getElementById('contact');
    target?.scrollIntoView({ behavior: 'smooth' });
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

  const handlePortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_PORTRAIT_MIME.has(file.type)) {
      setPortraitError('Format non autorisé : utilisez JPEG, PNG ou WebP.');
      return;
    }
    if (file.size > MAX_PORTRAIT_BYTES) {
      setPortraitError('Fichier trop volumineux (maximum 2 Mo).');
      return;
    }
    setPortraitError('');
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        const size = 320;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        try {
          const uploadedUrl = await uploadAdminPortrait(dataUrl);
          setPortraitUrl(sanitizePortraitSrc(`${uploadedUrl}?t=${Date.now()}`));
        } catch (err) {
          setPortraitError(
            err instanceof Error ? err.message : 'Échec du téléversement du portrait.'
          );
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePortrait = async () => {
    try {
      await deleteAdminPortrait();
      setPortraitUrl('');
      setPortraitError('');
    } catch (err) {
      setPortraitError(
        err instanceof Error ? err.message : 'Impossible de supprimer le portrait.'
      );
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const commandItems: CommandItem[] = useMemo(
    () => [
      {
        id: 'cmd-book',
        group: lang === 'en' ? 'Quick action' : 'Action rapide',
        label: lang === 'en' ? 'Book a 15-minute discovery call' : 'Planifier un appel découverte (15 min)',
        hint: 'Contact',
        keywords: 'appel call rdv booking calendly 15 min contact',
        icon: 'book',
        onSelect: () => handleSelectOfferCta('Échange découverte (15 min)', true),
      },
      {
        id: 'cmd-bastion',
        group: lang === 'en' ? 'Featured project' : 'Projet phare',
        label: 'bastionSOC — Console SOC L1 & démo interactive',
        hint: 'Demo',
        keywords: 'bastionsoc soc siem cyber securite alerte',
        icon: 'project',
        onSelect: () => setSelectedProjectId('bastionsoc'),
      },
      {
        id: 'cmd-cyberland',
        group: lang === 'en' ? 'Featured project' : 'Projet phare',
        label: 'Cyberland — Plateforme de labs cybersécurité',
        hint: 'Demo',
        keywords: 'cyberland lab wireshark linux sql',
        icon: 'project',
        onSelect: () => setSelectedProjectId('cyberland'),
      },
      {
        id: 'cmd-brief',
        group: lang === 'en' ? 'Recruiters' : 'Recruteurs',
        label: lang === 'en' ? 'Open 60-Second Recruiter Brief' : 'Ouvrir la Fiche Synthèse Recruteur (60s)',
        hint: '60s',
        keywords: 'recruteur rh manager synthese brief resume',
        icon: 'brief',
        onSelect: () => setIsBriefModalOpen(true),
      },
      {
        id: 'cmd-cv',
        group: 'Curriculum Vitae',
        label: lang === 'en' ? 'Open official PDF Resume' : 'Consulter le CV officiel (PDF)',
        hint: 'PDF',
        keywords: 'cv pdf resume telecharger',
        icon: 'cv',
        onSelect: () => setIsCvModalOpen(true),
      },
      {
        id: 'cmd-email',
        group: lang === 'en' ? 'Quick action' : 'Action rapide',
        label: lang === 'en' ? `Copy email (${PROFILE.email})` : `Copier l’e-mail (${PROFILE.email})`,
        hint: 'Copy',
        keywords: 'email mail copier adresse contact',
        icon: 'copy',
        onSelect: () => void handleCopyEmail(),
      },
      {
        id: 'cmd-about',
        group: 'Navigation',
        label: lang === 'en' ? 'About Fabrice · Story & Values' : 'À propos · Mon histoire & mes valeurs',
        keywords: 'a propos about histoire humain portrait valeurs liege',
        icon: 'nav',
        onSelect: () => scrollToSection('a-propos'),
      },
      {
        id: 'cmd-before-after',
        group: 'Navigation',
        label: lang === 'en' ? 'Before / After UX Comparator' : 'Comparateur interactif Avant / Après',
        keywords: 'avant apres comparateur slider refonte ux',
        icon: 'nav',
        onSelect: () => scrollToSection('avant-apres'),
      },
      {
        id: 'cmd-tools',
        group: 'Navigation',
        label: lang === 'en' ? 'SME Project Estimator & Security Audit' : 'Estimateur PME & Diagnostic Web/Sécurité',
        keywords: 'devis estimateur audit diagnostic score securite pme',
        icon: 'nav',
        onSelect: () => scrollToSection('outils'),
      },
      {
        id: 'cmd-method',
        group: 'Navigation',
        label: lang === 'en' ? '4-Step Method & FAQ' : 'Méthode en 4 étapes & FAQ',
        keywords: 'methode etapes faq tarifs delais propriete',
        icon: 'nav',
        onSelect: () => scrollToSection('methode'),
      },
      {
        id: 'cmd-lang',
        group: lang === 'en' ? 'Language' : 'Langue',
        label: lang === 'fr' ? 'Switch interface to English (EN)' : 'Passer l’interface en Français (FR)',
        hint: lang === 'fr' ? 'EN' : 'FR',
        keywords: 'langue language english francais fr en',
        icon: 'lang',
        onSelect: () => setLang((prev) => (prev === 'fr' ? 'en' : 'fr')),
      },
      {
        id: 'cmd-admin',
        group: 'Administration',
        label: lang === 'en' ? 'Admin Panel & Security Log' : 'Espace administrateur sécurisé',
        hint: 'Auth',
        keywords: 'admin connexion securite messages logs',
        icon: 'admin',
        onSelect: () => setIsAdminModalOpen(true),
      },
    ],
    [lang]
  );

  const safeLinkedinUrl = sanitizeExternalUrl(socialLinks.linkedinUrl);
  const safeGithubUrl = sanitizeExternalUrl(socialLinks.githubUrl);
  const safeBookingUrl = sanitizeExternalUrl(socialLinks.bookingUrl);
  const safePortraitSrc = sanitizePortraitSrc(portraitUrl);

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
                href="#projets"
                className="hover:text-[#060302] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.nav.projects}
              </a>
              <a
                href="#cybersecurite"
                className="hover:text-[#060302] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.nav.cyber}
              </a>
              <a
                href="#offres"
                className="hover:text-[#060302] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.nav.offers}
              </a>
              <a
                href="#parcours"
                className="hover:text-[#060302] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.nav.experience}
              </a>
              <a
                href="#cv"
                className="hover:text-[#060302] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.nav.cv}
              </a>
            </nav>

            {/* Zone 3: 1 Magnetic Primary Action */}
            <div className="flex items-center gap-3 shrink-0">
              <Magnetic strength={0.22} className="hidden sm:inline-block">
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center rounded-lg bg-[#C7391E] px-4 py-2 text-xs font-medium text-white hover:bg-[#57261B] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E]"
                >
                  {copy.nav.contactCta}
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
                    href="#offres"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1 hover:text-[#C7391E]"
                  >
                    Offres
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
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <motion.p
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.55, ease: EASE_SWISS }}
                      className="text-sm font-medium text-[#464C43]"
                    >
                      <span className="text-[#C7391E]">{copy.hero.eyebrowRole}</span>
                      <span className="mx-2 text-[#B4AB9D]" aria-hidden="true">·</span>
                      {copy.hero.eyebrowLoc}
                    </motion.p>

                    {/* Clean Inline FR / EN Language Switcher */}
                    <div
                      role="group"
                      aria-label="Choisir la langue"
                      className="inline-flex items-center gap-1 font-mono text-xs text-[#6B665D]"
                    >
                      <button
                        type="button"
                        onClick={() => setLang('fr')}
                        aria-pressed={lang === 'fr'}
                        className={`px-1.5 py-0.5 transition-colors ${
                          lang === 'fr'
                            ? 'font-semibold text-[#060302] underline underline-offset-4 decoration-[#C7391E]'
                            : 'hover:text-[#060302]'
                        }`}
                      >
                        FR
                      </button>
                      <span aria-hidden="true">/</span>
                      <button
                        type="button"
                        onClick={() => setLang('en')}
                        aria-pressed={lang === 'en'}
                        className={`px-1.5 py-0.5 transition-colors ${
                          lang === 'en'
                            ? 'font-semibold text-[#060302] underline underline-offset-4 decoration-[#C7391E]'
                            : 'hover:text-[#060302]'
                        }`}
                      >
                        EN
                      </button>
                    </div>
                  </div>

                  <SplitHeadline
                    key={`hero-h1-${lang}`}
                    as="h1"
                    text={copy.hero.headline}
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
                    {copy.hero.intro}
                  </motion.p>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.46, ease: EASE_SWISS }}
                  className="mt-8 space-y-4 pt-2"
                >
                  <div className="flex flex-wrap items-center gap-3.5">
                    <Magnetic strength={0.25}>
                      <motion.a
                        href="#projets"
                        whileTap={{ scale: 0.97 }}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#C7391E] px-6 py-3 text-sm font-medium text-white hover:bg-[#57261B] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E]"
                      >
                        <span>{copy.hero.ctaProjects}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </motion.a>
                    </Magnetic>

                    <Magnetic strength={0.18}>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleSelectOfferCta('Échange découverte (15 min)', true)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#D4CEC3] bg-white px-5 py-3 text-sm font-medium text-[#060302] hover:border-[#060302] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E]"
                      >
                        <Calendar className="h-4 w-4 text-[#C7391E]" />
                        <span>{copy.hero.ctaBook}</span>
                      </motion.button>
                    </Magnetic>
                  </div>

                  <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#464C43]">
                    <button
                      type="button"
                      onClick={() => setIsCvModalOpen(true)}
                      className="inline-flex items-center gap-1.5 hover:text-[#060302] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>{copy.hero.ctaCv}</span>
                    </button>
                    <span className="text-[#B4AB9D]" aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => setIsBriefModalOpen(true)}
                      className="inline-flex items-center gap-1.5 text-[#060302] hover:text-[#C7391E] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>{copy.hero.ctaBrief}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              </div>

              {/* Right Column: Warm Atelier & Interactive Identity Panel */}
              <div className="lg:col-span-6">
                <HeroStudioPanel lang={lang} />
              </div>
            </div>

            {/* Full-Width 4-Column Rolling Metric Proof Strip */}
            <div className="mt-14 border-y border-[#DDD7CD] py-8">
              <dl className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                {copy.hero.metrics.map((metric, idx) => (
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

          {/* Human Story & Values Spread ("À propos · L'humain derrière le code") */}
          <AboutStorySection
            lang={lang}
            isAdmin={isAdmin}
            portraitUrl={safePortraitSrc}
            onPortraitUpload={handlePortraitUpload}
            onRemovePortrait={() => void handleRemovePortrait()}
            onBookCoffeeCall={() =>
              handleSelectOfferCta(
                lang === 'en'
                  ? '15 min coffee or video chat'
                  : 'Faisons connaissance — Café à Liège ou visio (15 min)',
                true
              )
            }
          />

          {/* Chapter 01: Brand Identity System & Disciplines */}
          <section id="identite" className="border-b border-[#DDD7CD] bg-[#FAF9F7] scroll-mt-16">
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
                      {copy.sections.identityTag}
                    </motion.p>
                    <SplitHeadline
                      key={`identity-h2-${lang}`}
                      as="h2"
                      text={copy.sections.identityTitle}
                      className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#060302]"
                      style={{ textWrap: 'balance' }}
                    />
                  </div>
                  <p className="text-xs text-[#464C43]">
                    {copy.sections.identityHint}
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
                  <p className="font-mono text-xs text-[#C7391E]">{copy.sections.principlesTag}</p>
                  <SplitHeadline
                    key={`principles-h3-${lang}`}
                    as="h3"
                    text={copy.sections.principlesTitle}
                    className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#060302]"
                    style={{ textWrap: 'balance' }}
                  />
                  <p className="mt-3 text-sm leading-relaxed text-[#464C43]">
                    {copy.sections.principlesDesc}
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
                <p className="font-mono text-xs text-[#C7391E]">{copy.sections.projectsTag}</p>
                <SplitHeadline
                  key={`projects-h2-${lang}`}
                  as="h2"
                  text={copy.sections.projectsTitle}
                  className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#060302]"
                  style={{ textWrap: 'balance' }}
                />
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#464C43]">
                  {copy.sections.projectsDesc}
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

                {isAdmin && (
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
                )}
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
                        onClick={() => setSelectedProjectId(project.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedProjectId(project.id);
                          }
                        }}
                        ariaLabel={`Ouvrir l’étude de cas et la démo interactive : ${project.title}`}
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
                              {isAdmin && isCustom && (
                                <button
                                  type="button"
                                  onClick={(e) => void handleRemoveCustomProject(project.id, e)}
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
                              <span>Démo &amp; étude</span>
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

          {/* Interactive Before / After UX & SOC Comparison Curtain */}
          <BeforeAfterShowcase
            lang={lang}
            onBookCall={(subject) => handleSelectOfferCta(subject, true)}
          />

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

          {/* Chapter 04: Recruiter & SME Client Offers, Build in Public Journal & Recommendations */}
          <RecruiterClientSection
            lang={lang}
            isAdmin={isAdmin}
            recommendations={recommendations}
            onAddRecommendation={handleAddRecommendation}
            onRemoveRecommendation={handleRemoveRecommendation}
            onSelectOfferCta={handleSelectOfferCta}
            onOpenRecruiterBrief={() => setIsBriefModalOpen(true)}
          />

          {/* Interactive SME Project Estimator & Web/Security Express Audit */}
          <InteractiveToolsSection
            lang={lang}
            onSendToContact={(subject, _note, openBooking) =>
              handleSelectOfferCta(subject, openBooking)
            }
          />

          {/* 4-Step Method & Anti-Objection FAQ */}
          <ProcessAndFaqSection
            lang={lang}
            onBookCall={(subject) => handleSelectOfferCta(subject, true)}
          />

          {/* Chapter 05: Parcours with Scroll-Drawing Timeline Rail */}
          <section id="parcours" className="bg-white scroll-mt-16">
            <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
              <div className="max-w-2xl">
                <p className="font-mono text-xs text-[#C7391E]">{copy.sections.experienceTag}</p>
                <SplitHeadline
                  key={`exp-h2-${lang}`}
                  as="h2"
                  text={copy.sections.experienceTitle}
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
                    {copy.sections.cvTag}
                  </p>
                  <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    {copy.sections.cvTitle}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#D8D2C7]">
                    {copy.sections.cvDesc}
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
                      <span>{copy.sections.cvPreview}</span>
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
                      <span>{copy.sections.cvDownload}</span>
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
                    <p className="font-mono text-xs text-[#C7391E]">{copy.sections.contactTag}</p>
                    <SplitHeadline
                      key={`contact-h2-${lang}`}
                      as="h2"
                      text={copy.sections.contactTitle}
                      accentChar="."
                      className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#060302]"
                      style={{ textWrap: 'balance' }}
                    />
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#464C43]">
                      {copy.sections.contactDesc}
                    </p>
                  </div>

                  {/* Human Portrait Card (Upload Real Portrait or Swiss Monogram Frame) */}
                  <div className="flex items-center gap-4 rounded-xl border border-[#DDD7CD] bg-white p-3.5">
                    <div className="relative h-16 w-16 rounded-xl overflow-hidden bg-[#060302] text-white flex items-center justify-center shrink-0">
                      {safePortraitSrc ? (
                        <img
                          src={safePortraitSrc}
                          alt={PROFILE.fullName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="font-display text-xl font-bold tracking-tight">
                          FL<span className="text-[#C7391E]">.</span>
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-bold text-[#060302]">
                        {PROFILE.fullName}
                      </p>
                      <p className="text-xs text-[#464C43] truncate">
                        {lang === 'en'
                          ? 'Direct reply · Liège, Belgium'
                          : 'Interlocuteur unique · Liège, Belgique'}
                      </p>
                      {portraitError && (
                        <p role="alert" className="mt-1 text-[11px] font-medium text-[#C7391E]">
                          {portraitError}
                        </p>
                      )}
                      {isAdmin && (
                        <>
                          <div className="mt-1.5 flex items-center gap-3 text-[11px] font-medium">
                            <button
                              type="button"
                              onClick={() => portraitInputRef.current?.click()}
                              className="inline-flex items-center gap-1 text-[#C7391E] hover:text-[#57261B] transition-colors"
                            >
                              <Camera className="h-3 w-3" />
                              <span>
                                {safePortraitSrc
                                  ? lang === 'en'
                                    ? 'Change photo'
                                    : 'Changer la photo'
                                  : lang === 'en'
                                    ? 'Add my portrait'
                                    : 'Ajouter ma photo'}
                              </span>
                            </button>
                            {safePortraitSrc && (
                              <button
                                type="button"
                                onClick={() => void handleRemovePortrait()}
                                className="text-[#6B665D] hover:text-[#060302] transition-colors"
                              >
                                {lang === 'en' ? 'Remove' : 'Retirer'}
                              </button>
                            )}
                          </div>
                          <input
                            ref={portraitInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handlePortraitUpload}
                            className="sr-only"
                            aria-label="Importer votre portrait professionnel"
                          />
                        </>
                      )}
                    </div>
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
                      <dt className="text-xs text-[#6B665D]">Langues &amp; mobilité</dt>
                      <dd className="mt-0.5 text-[#464C43]">{PROFILE.languages}</dd>
                      <dd className="mt-1 text-xs text-[#6B665D]">{PROFILE.mobility}</dd>
                    </div>

                    <div className="py-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <dt className="text-xs text-[#6B665D]">Profils publics</dt>
                        <dd className="mt-1 flex flex-wrap items-center gap-4 text-xs font-medium">
                          {safeLinkedinUrl ? (
                            <a
                              href={safeLinkedinUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#060302] hover:text-[#C7391E] underline underline-offset-4"
                            >
                              <span>LinkedIn</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          ) : null}
                          {safeGithubUrl ? (
                            <a
                              href={safeGithubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#060302] hover:text-[#C7391E] underline underline-offset-4"
                            >
                              <span>GitHub</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          ) : null}
                          {safeBookingUrl ? (
                            <a
                              href={safeBookingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#C7391E] hover:text-[#57261B] underline underline-offset-4"
                            >
                              <span>Agenda en ligne</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          ) : null}
                          {!safeLinkedinUrl && !safeGithubUrl && !safeBookingUrl && (
                            <span className="text-[#6B665D] font-normal">
                              {isAdmin
                                ? 'Ajoutez vos liens LinkedIn, GitHub ou Calendly'
                                : 'Liens transmis directement sur demande'}
                            </span>
                          )}
                        </dd>
                      </div>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => setIsSocialModalOpen(true)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC3] bg-white px-3 py-1.5 text-xs font-medium text-[#060302] hover:border-[#C7391E] hover:text-[#C7391E] transition-colors whitespace-nowrap shrink-0"
                        >
                          <Link2 className="h-3.5 w-3.5" />
                          <span>Mes liens</span>
                        </button>
                      )}
                    </div>
                  </dl>
                </motion.div>

                {/* Right Interactive Contact & 15-Min Call Scheduler Card */}
                <motion.div
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6, delay: 0.1, ease: EASE_SWISS }}
                  className="lg:col-span-7"
                >
                  <ContactBookingCard
                    mode={contactMode}
                    onModeChange={setContactMode}
                    subject={contactSubject}
                    onSubjectChange={setContactSubject}
                    externalBookingUrl={safeBookingUrl}
                  />
                </motion.div>
              </div>
            </div>
          </section>
        </main>

        {/* Brand Book Colophon Footer */}
        <footer className="bg-[#060302] text-[#B4AB9D]">
          <div className="mx-auto max-w-6xl px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
            <p>
              © {new Date().getFullYear()} {PROFILE.fullName} —{' '}
              {lang === 'en'
                ? 'Handcrafted in Flémalle-Grande, Liège'
                : 'Fait avec soin à Flémalle-Grande, Liège'}
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <a href="#projets" className="hover:text-white transition-colors">
                Projets
              </a>
              <a href="#cybersecurite" className="hover:text-white transition-colors">
                Cybersécurité
              </a>
              <a href="#offres" className="hover:text-white transition-colors">
                Offres
              </a>
              <a href="#parcours" className="hover:text-white transition-colors">
                Parcours
              </a>
              {safeLinkedinUrl && (
                <a
                  href={safeLinkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
              )}
              {safeGithubUrl && (
                <a
                  href={safeGithubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  GitHub
                </a>
              )}
              <a
                href={CV_FILE_PATH}
                download="CV_Fabrice_Lago.pdf"
                className="text-white hover:text-[#C7391E] transition-colors"
              >
                {lang === 'en' ? 'Download Resume (PDF)' : 'Télécharger le CV (PDF)'}
              </a>
              <button
                type="button"
                onClick={() => setIsCmdOpen(true)}
                className="inline-flex items-center gap-1 font-mono text-white/80 hover:text-white transition-colors"
              >
                <Command className="h-3 w-3" />
                <span>K</span>
              </button>
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'fr' ? 'en' : 'fr'))}
                className="font-mono text-white/80 hover:text-white transition-colors"
              >
                {lang === 'fr' ? 'EN' : 'FR'}
              </button>
              <button
                type="button"
                onClick={() => setIsAdminModalOpen(true)}
                className="inline-flex items-center gap-1 text-[#B4AB9D] hover:text-white transition-colors"
              >
                <Lock className="h-3 w-3" />
                <span>{isAdmin ? 'Admin actif' : 'Espace admin'}</span>
              </button>
            </div>
          </div>
        </footer>

        {/* Discreet Scroll-Triggered Floating Quick Action Dock */}
        <AnimatePresence>
          {showFloatingDock && (
            <motion.div
              key="floating-dock"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.24, ease: EASE_SWISS }}
              className="fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-xl border border-[#DDD7CD] bg-white/95 backdrop-blur-md p-1.5 shadow-lg"
            >
              <button
                type="button"
                onClick={() => handleSelectOfferCta('Échange découverte (15 min)', true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C7391E] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#57261B] transition-colors whitespace-nowrap"
              >
                <Calendar className="h-3.5 w-3.5" />
                <span>{lang === 'en' ? 'Book 15 min' : 'Appel 15 min'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCmdOpen(true)}
                aria-label={lang === 'en' ? 'Open command palette' : 'Ouvrir la palette de commandes'}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DDD7CD] bg-[#FAF9F7] px-2.5 py-2 font-mono text-[11px] font-medium text-[#060302] hover:border-[#060302] transition-colors whitespace-nowrap"
              >
                <Command className="h-3 w-3" />
                <span>K</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive Modals with AnimatePresence */}
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProjectId(null)}
          onSaveLinks={isAdmin ? handleSaveProjectLinks : undefined}
        />
        <AddProjectModal
          isOpen={isAdmin && isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddProject}
        />
        <CvModal
          isOpen={isCvModalOpen}
          onClose={() => setIsCvModalOpen(false)}
        />
        <RecruiterBriefModal
          isOpen={isBriefModalOpen}
          lang={lang}
          onClose={() => setIsBriefModalOpen(false)}
        />
        <SocialLinksModal
          isOpen={isAdmin && isSocialModalOpen}
          links={socialLinks}
          onClose={() => setIsSocialModalOpen(false)}
          onSave={handleSaveSocialLinks}
        />
        <AdminSecurityModal
          isOpen={isAdminModalOpen}
          authStatus={authStatus}
          onClose={() => setIsAdminModalOpen(false)}
          onAuthChange={setAuthStatus}
        />
        <CommandPalette
          isOpen={isCmdOpen}
          lang={lang}
          commands={commandItems}
          onClose={() => setIsCmdOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
