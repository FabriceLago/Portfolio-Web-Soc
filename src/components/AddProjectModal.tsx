import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { ProjectCategory, ProjectItem } from '../data/portfolioData';
import { isValidOptionalExternalUrl, sanitizeExternalUrl } from '../utils/urlSecurity';

interface AddProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (project: ProjectItem) => void | Promise<void>;
}

const CATEGORIES: Exclude<ProjectCategory, 'Tous'>[] = [
  'Cybersécurité',
  'Full-Stack',
  'UX/UI',
];

const EASE_SWISS = [0.16, 1, 0.3, 1] as const;

export const AddProjectModal: React.FC<AddProjectModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Exclude<ProjectCategory, 'Tous'>>('Full-Stack');
  const [year, setYear] = useState('2026');
  const [role, setRole] = useState('Développeur Web & UX/UI');
  const [summary, setSummary] = useState('');
  const [stackInput, setStackInput] = useState('React, TypeScript, Tailwind CSS');
  const [liveUrl, setLiveUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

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
    if (!title.trim() || !summary.trim()) {
      setError('Veuillez renseigner au minimum le titre et la description du projet.');
      return;
    }
    if (!isValidOptionalExternalUrl(liveUrl) || !isValidOptionalExternalUrl(repoUrl)) {
      setError('Les liens doivent commencer par https:// ou http://.');
      return;
    }

    const parsedStack = stackInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newProject: ProjectItem = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      category,
      year: year.trim() || '2026',
      role: role.trim() || 'Développeur Web',
      summary: summary.trim(),
      challenge: summary.trim(),
      solution:
        'Projet ajouté directement depuis l’interface du portfolio avec architecture web moderne et responsive.',
      outcomes: [
        'Interface responsive adaptée aux écrans desktop et mobiles',
        'Code structuré et maintenable',
      ],
      stack: parsedStack.length > 0 ? parsedStack : ['Web'],
      visualKey: 'custom',
      codeLanguage: 'TypeScript',
      codeSnippet: `export const project = {\n  title: ${JSON.stringify(title.trim())},\n  category: ${JSON.stringify(category)},\n  year: ${JSON.stringify(year.trim() || '2026')},\n  stack: ${JSON.stringify(parsedStack)}\n};`,
      liveUrl: sanitizeExternalUrl(liveUrl) || undefined,
      repoUrl: sanitizeExternalUrl(repoUrl) || undefined,
    };

    setSaving(true);
    setError('');
    try {
      await onAdd(newProject);
      setTitle('');
      setSummary('');
      setLiveUrl('');
      setRepoUrl('');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Impossible d’enregistrer le projet.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="add-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060302]/75 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-project-title"
          onClick={onClose}
        >
          <motion.div
            key="add-modal-panel"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.26, ease: EASE_SWISS }}
            className="w-full max-w-xl rounded-2xl bg-white border border-[#DDD7CD] overflow-hidden my-auto text-[#060302]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E0D8] px-6 py-4 bg-[#FAF9F7]">
              <h2
                id="add-project-title"
                className="font-display text-lg font-bold tracking-tight text-[#060302]"
              >
                Ajouter un projet au portfolio
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer la fenêtre"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DDD7CD] bg-white text-[#464C43] hover:bg-[#060302] hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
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

              <div>
                <label htmlFor="proj-title" className="block text-xs font-medium text-[#464C43]">
                  Titre du projet
                </label>
                <input
                  id="proj-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex. Gestionnaire de parc informatique"
                  className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] placeholder:text-[#8A8276] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="proj-category" className="block text-xs font-medium text-[#464C43]">
                    Catégorie
                  </label>
                  <select
                    id="proj-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as Exclude<ProjectCategory, 'Tous'>)
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="proj-year" className="block text-xs font-medium text-[#464C43]">
                    Année
                  </label>
                  <input
                    id="proj-year"
                    type="text"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#060302] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="proj-role" className="block text-xs font-medium text-[#464C43]">
                  Rôle
                </label>
                <input
                  id="proj-role"
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="proj-summary" className="block text-xs font-medium text-[#464C43]">
                  Description concise
                </label>
                <textarea
                  id="proj-summary"
                  required
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Décrivez l’objectif du projet, son public et votre contribution technique."
                  className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] placeholder:text-[#8A8276] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="proj-stack" className="block text-xs font-medium text-[#464C43]">
                  Technologies (séparées par des virgules)
                </label>
                <input
                  id="proj-stack"
                  type="text"
                  value={stackInput}
                  onChange={(e) => setStackInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="proj-live" className="block text-xs font-medium text-[#464C43]">
                    Lien démo (optionnel)
                  </label>
                  <input
                    id="proj-live"
                    type="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] placeholder:text-[#8A8276] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="proj-repo" className="block text-xs font-medium text-[#464C43]">
                    Lien GitHub (optionnel)
                  </label>
                  <input
                    id="proj-repo"
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] placeholder:text-[#8A8276] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E5E0D8]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-[#464C43] hover:text-[#060302] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#C7391E] hover:bg-[#57261B] rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  {saving ? 'Enregistrement…' : 'Enregistrer le projet'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
