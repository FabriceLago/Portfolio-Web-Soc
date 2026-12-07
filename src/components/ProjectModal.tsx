import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, ArrowUpRight, Copy, Check } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';
import { ProjectArtwork } from './ProjectArtwork';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

type ModalTab = 'overview' | 'code';
const EASE_SWISS = [0.16, 1, 0.3, 1] as const;

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const [activeTab, setActiveTab] = useState<ModalTab>('overview');
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    setActiveTab('overview');
    setCopiedCode(false);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  const handleCopyCode = async () => {
    if (!project) return;
    try {
      await navigator.clipboard.writeText(project.codeSnippet);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060302]/75 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={onClose}
        >
          <motion.div
            key="project-modal-panel"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: EASE_SWISS }}
            className="relative w-full max-w-4xl rounded-2xl bg-white border border-[#DDD7CD] overflow-hidden my-auto max-h-[90vh] flex flex-col text-[#060302]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D8] px-6 py-5 bg-[#FAF9F7] shrink-0">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#464C43]">
                  <span className="font-medium text-[#C7391E]">{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{project.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.role}</span>
                </div>
                <h2
                  id="project-modal-title"
                  className="mt-1.5 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#060302]"
                >
                  {project.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer l’étude de cas"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DDD7CD] bg-white text-[#464C43] hover:bg-[#060302] hover:text-white transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto px-6 py-6 space-y-6">
              {/* Interactive View Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 rounded-lg bg-[#EFECE6] p-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('overview')}
                    className={`relative px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === 'overview'
                        ? 'text-white'
                        : 'text-[#464C43] hover:text-[#060302]'
                    }`}
                  >
                    {activeTab === 'overview' && (
                      <motion.span
                        layoutId="modalTabBg"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-[#060302]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">Aperçu visuel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('code')}
                    className={`relative px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === 'code'
                        ? 'text-white'
                        : 'text-[#464C43] hover:text-[#060302]'
                    }`}
                  >
                    {activeTab === 'code' && (
                      <motion.span
                        layoutId="modalTabBg"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-[#060302]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">
                      Extrait de code ({project.codeLanguage})
                    </span>
                  </button>
                </div>

                {(project.liveUrl || project.repoUrl) && (
                  <div className="flex items-center gap-4 text-xs font-medium">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#C7391E] hover:text-[#57261B] underline underline-offset-4 whitespace-nowrap shrink-0"
                      >
                        Ouvrir la démo
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#060302] hover:text-[#C7391E] underline underline-offset-4 whitespace-nowrap shrink-0"
                      >
                        Code source
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Media or Code Stage */}
              <AnimatePresence mode="wait">
                {activeTab === 'overview' ? (
                  <motion.div
                    key="modal-overview"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE_SWISS }}
                    className="h-64 sm:h-80 rounded-xl overflow-hidden border border-[#DDD7CD]"
                  >
                    <ProjectArtwork
                      visualKey={project.visualKey}
                      title={project.title}
                      imageUrl={project.imageUrl}
                      imageAlt={project.imageAlt}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="modal-code"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE_SWISS }}
                    className="rounded-xl bg-[#060302] border border-[#2B2521] overflow-hidden"
                  >
                    <div className="flex items-center justify-between border-b border-white/15 px-4 py-2.5 text-xs text-[#B4AB9D]">
                      <span className="font-mono">{project.codeLanguage}</span>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="inline-flex items-center gap-1.5 text-white hover:text-[#B4AB9D] transition-colors whitespace-nowrap shrink-0"
                      >
                        {copiedCode ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#40A84A]" />
                            <span>Copié</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copier l’extrait</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-5 font-mono text-xs sm:text-[13px] leading-relaxed text-[#F5F3EF] overflow-x-auto m-0">
                      <code>{project.codeSnippet}</code>
                    </pre>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Context & Architecture Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <h3 className="font-display text-base font-bold text-[#060302]">
                    Contexte & enjeu
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#464C43]">
                    {project.challenge}
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#060302]">
                    Solution mise en œuvre
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#464C43]">
                    {project.solution}
                  </p>
                </div>
              </div>

              {/* Deliverables & Tech Stack */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 border-t border-[#E5E0D8] pt-6">
                <div className="md:col-span-7">
                  <h3 className="font-display text-base font-bold text-[#060302]">
                    Points clés & livrables
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#464C43] list-disc pl-5">
                    {project.outcomes.map((item, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-5">
                  <h3 className="font-display text-base font-bold text-[#060302]">
                    Technologies & disciplines
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#464C43]">
                    {project.stack.join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
