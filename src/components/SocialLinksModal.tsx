import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Link2 } from 'lucide-react';
import { SocialLinksConfig } from '../data/portfolioData';
import { isValidOptionalExternalUrl, sanitizeExternalUrl } from '../utils/urlSecurity';

interface SocialLinksModalProps {
  isOpen: boolean;
  links: SocialLinksConfig;
  onClose: () => void;
  onSave: (links: SocialLinksConfig) => void | Promise<void>;
}

const EASE_SWISS = [0.16, 1, 0.3, 1] as const;

export const SocialLinksModal: React.FC<SocialLinksModalProps> = ({
  isOpen,
  links,
  onClose,
  onSave,
}) => {
  const [linkedinUrl, setLinkedinUrl] = useState(links.linkedinUrl);
  const [githubUrl, setGithubUrl] = useState(links.githubUrl);
  const [bookingUrl, setBookingUrl] = useState(links.bookingUrl);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLinkedinUrl(links.linkedinUrl);
      setGithubUrl(links.githubUrl);
      setBookingUrl(links.bookingUrl);
      setError('');
    }
  }, [isOpen, links]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !isValidOptionalExternalUrl(linkedinUrl) ||
      !isValidOptionalExternalUrl(githubUrl) ||
      !isValidOptionalExternalUrl(bookingUrl)
    ) {
      setError('Chaque lien doit commencer par https:// ou http://.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSave({
        linkedinUrl: sanitizeExternalUrl(linkedinUrl) || '',
        githubUrl: sanitizeExternalUrl(githubUrl) || '',
        bookingUrl: sanitizeExternalUrl(bookingUrl) || '',
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Impossible d’enregistrer les liens.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="social-links-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060302]/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="social-links-title"
          onClick={onClose}
        >
          <motion.div
            key="social-links-panel"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.26, ease: EASE_SWISS }}
            className="w-full max-w-lg rounded-2xl bg-white border border-[#DDD7CD] overflow-hidden text-[#060302]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E0D8] px-6 py-4 bg-[#FAF9F7]">
              <div className="flex items-center gap-2">
                <Link2 className="h-4 w-4 text-[#C7391E]" />
                <h2 id="social-links-title" className="font-display text-lg font-bold">
                  Configurer vos liens publics
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer la configuration"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDD7CD] bg-white text-[#464C43] hover:bg-[#060302] hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#C7391E]/30 bg-[#C7391E]/10 px-3.5 py-2.5 text-xs font-medium text-[#57261B]"
                >
                  {error}
                </p>
              )}

              <p className="text-xs leading-relaxed text-[#464C43]">
                Renseignez vos profils réels (LinkedIn, GitHub, Calendly ou Cal.com) : ils apparaîtront immédiatement dans la section Contact et le pied de page.
              </p>

              <div>
                <label htmlFor="cfg-linkedin" className="block text-xs font-medium text-[#464C43]">
                  Profil LinkedIn
                </label>
                <input
                  id="cfg-linkedin"
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://www.linkedin.com/in/fabrice-lago"
                  className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="cfg-github" className="block text-xs font-medium text-[#464C43]">
                  Profil GitHub
                </label>
                <input
                  id="cfg-github"
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/votre-identifiant"
                  className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="cfg-booking" className="block text-xs font-medium text-[#464C43]">
                  Lien de prise de rendez-vous (Calendly / Cal.com)
                </label>
                <input
                  id="cfg-booking"
                  type="url"
                  value={bookingUrl}
                  onChange={(e) => setBookingUrl(e.target.value)}
                  placeholder="https://cal.com/fabrice-lago/15min"
                  className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#D4CEC3] bg-white px-4 py-2 text-xs font-medium text-[#060302]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#C7391E] px-5 py-2 text-xs font-medium text-white hover:bg-[#57261B] transition-colors disabled:opacity-60"
                >
                  {saving ? 'Enregistrement…' : 'Enregistrer mes liens'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
