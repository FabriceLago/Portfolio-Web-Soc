import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Copy,
  Download,
  FileText,
  Globe,
  Lock,
  Search,
  Shield,
  Terminal,
  X,
} from 'lucide-react';
import { Language } from '../i18n/translations';

export interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  keywords: string;
  icon: 'nav' | 'project' | 'book' | 'copy' | 'brief' | 'cv' | 'lang' | 'admin';
  onSelect: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  lang: Language;
  commands: CommandItem[];
  onClose: () => void;
}

const EASE_SWISS = [0.16, 1, 0.3, 1] as const;

const CommandIcon: React.FC<{ type: CommandItem['icon'] }> = ({ type }) => {
  switch (type) {
    case 'project':
      return <Shield className="h-4 w-4 text-[#C7391E]" />;
    case 'book':
      return <Calendar className="h-4 w-4 text-[#C7391E]" />;
    case 'copy':
      return <Copy className="h-4 w-4 text-[#464C43]" />;
    case 'brief':
      return <FileText className="h-4 w-4 text-[#060302]" />;
    case 'cv':
      return <Download className="h-4 w-4 text-[#060302]" />;
    case 'lang':
      return <Globe className="h-4 w-4 text-[#464C43]" />;
    case 'admin':
      return <Lock className="h-4 w-4 text-[#C7391E]" />;
    default:
      return <Terminal className="h-4 w-4 text-[#464C43]" />;
  }
};

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  lang,
  commands,
  onClose,
}) => {
  const isEn = lang === 'en';
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.group.toLowerCase().includes(q) ||
        cmd.keywords.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].onSelect();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, filtered, activeIndex, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cmd-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#060302]/70 backdrop-blur-xs px-4 pt-20 sm:pt-28"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? 'Quick command palette' : 'Palette de commandes rapide'}
          onClick={onClose}
        >
          <motion.div
            key="cmd-panel"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: EASE_SWISS }}
            className="w-full max-w-xl rounded-2xl bg-white border border-[#DDD7CD] shadow-2xl overflow-hidden text-[#060302]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 border-b border-[#E5E0D8] px-4 py-3.5 bg-[#FAF9F7]">
              <Search className="h-4 w-4 text-[#C7391E] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'Jump to bastionSOC, book 15 min, copy email, download CV…'
                    : 'Aller à bastionSOC, réserver 15 min, copier l’e-mail, ouvrir le CV…'
                }
                className="w-full bg-transparent text-sm text-[#060302] placeholder:text-[#8A8276] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer"
                className="rounded border border-[#DDD7CD] bg-white p-1 text-[#464C43] hover:text-[#060302]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-80 overflow-y-auto py-2">
              {filtered.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-[#6B665D]">
                  {isEn ? 'No matching action.' : 'Aucune action correspondante.'}
                </p>
              ) : (
                filtered.map((cmd, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        cmd.onSelect();
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                        isActive ? 'bg-[#F5F3EF]' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CommandIcon type={cmd.icon} />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#060302] truncate">
                            {cmd.label}
                          </p>
                          <p className="text-[11px] text-[#6B665D] truncate">{cmd.group}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {cmd.hint && (
                          <span className="font-mono text-[10px] text-[#6B665D]">
                            {cmd.hint}
                          </span>
                        )}
                        <ArrowRight
                          className={`h-3.5 w-3.5 transition-transform ${
                            isActive ? 'text-[#C7391E] translate-x-0.5' : 'text-[#B4AB9D]'
                          }`}
                        />
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer hints */}
            <div className="flex items-center justify-between border-t border-[#EFECE6] bg-[#FAF9F7] px-4 py-2.5 font-mono text-[10px] text-[#6B665D]">
              <span>↑↓ {isEn ? 'navigate' : 'naviguer'} · ↵ {isEn ? 'open' : 'ouvrir'}</span>
              <span>ESC {isEn ? 'close' : 'fermer'}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
