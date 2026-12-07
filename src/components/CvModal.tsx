import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Download } from 'lucide-react';
import { CV_FILE_PATH } from '../data/portfolioData';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const EASE_SWISS = [0.16, 1, 0.3, 1] as const;

export const CvModal: React.FC<CvModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cv-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060302]/80 backdrop-blur-xs p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cv-modal-title"
          onClick={onClose}
        >
          <motion.div
            key="cv-modal-panel"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: EASE_SWISS }}
            className="w-full max-w-5xl h-[88vh] rounded-2xl bg-white border border-[#DDD7CD] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#E5E0D8] px-6 py-4 bg-[#FAF9F7] shrink-0">
              <div>
                <h2
                  id="cv-modal-title"
                  className="font-display text-lg font-bold tracking-tight text-[#060302]"
                >
                  Curriculum Vitae — Fabrice Lago
                </h2>
                <p className="text-xs text-[#464C43]">
                  Document officiel au format PDF (2 pages)
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <a
                  href={CV_FILE_PATH}
                  download="CV_Fabrice_Lago.pdf"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C7391E] px-4 py-2 text-xs font-medium text-white hover:bg-[#57261B] transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4" />
                  <span>Télécharger le PDF</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fermer l’aperçu du CV"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DDD7CD] bg-white text-[#464C43] hover:bg-[#060302] hover:text-white transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-[#EFECE6]">
              <iframe
                src={CV_FILE_PATH}
                title="Curriculum Vitae de Fabrice Lago"
                className="h-full w-full border-0"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
