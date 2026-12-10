import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, Copy, Plus, Trash2, BookOpen } from 'lucide-react';
import {
  AudienceMode,
  BUILD_IN_PUBLIC_ENTRIES,
  COLLABORATION_OFFERS,
  JournalEntry,
  RecommendationItem,
  VERIFIED_TRUST_PILLARS,
} from '../data/portfolioData';
import { Language } from '../i18n/translations';
import { EASE_SWISS, Magnetic, SplitHeadline } from './MotionPrimitives';

interface RecruiterClientSectionProps {
  lang?: Language;
  isAdmin: boolean;
  recommendations: RecommendationItem[];
  onAddRecommendation: (item: RecommendationItem) => void | Promise<void>;
  onRemoveRecommendation: (id: string) => void | Promise<void>;
  onSelectOfferCta: (subject: string, openBooking?: boolean) => void;
  onOpenRecruiterBrief?: () => void;
}

export const RecruiterClientSection: React.FC<RecruiterClientSectionProps> = ({
  lang = 'fr',
  isAdmin,
  recommendations,
  onAddRecommendation,
  onRemoveRecommendation,
  onSelectOfferCta,
  onOpenRecruiterBrief,
}) => {
  const isEn = lang === 'en';
  const [audience, setAudience] = useState<AudienceMode>('recruteurs');
  const [expandedNoteId, setExpandedNoteId] = useState<string>(BUILD_IN_PUBLIC_ENTRIES[0].id);
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);

  // Add real recommendation form state
  const [showRecForm, setShowRecForm] = useState(false);
  const [recAuthor, setRecAuthor] = useState('');
  const [recRole, setRecRole] = useState('');
  const [recContext, setRecContext] = useState('');
  const [recQuote, setRecQuote] = useState('');
  const [recError, setRecError] = useState('');

  const visibleOffers = COLLABORATION_OFFERS.filter((offer) => offer.audience === audience);

  const handleCopyLinkedinDraft = async (entry: JournalEntry) => {
    try {
      await navigator.clipboard.writeText(entry.linkedinDraft);
      setCopiedNoteId(entry.id);
      setTimeout(() => setCopiedNoteId(null), 2200);
    } catch {
      setCopiedNoteId(null);
    }
  };

  const handleRecommendationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recAuthor.trim() || !recQuote.trim()) return;
    setRecError('');
    try {
      await onAddRecommendation({
        id: `rec-${Date.now()}`,
        author: recAuthor.trim(),
        role: recRole.trim() || 'Collaborateur / Client',
        context: recContext.trim() || 'Recommandation vérifiée',
        quote: recQuote.trim(),
      });
      setRecAuthor('');
      setRecRole('');
      setRecContext('');
      setRecQuote('');
      setShowRecForm(false);
    } catch (err) {
      setRecError(
        err instanceof Error ? err.message : 'Impossible d’enregistrer la recommandation.'
      );
    }
  };

  return (
    <>
      {/* Chapter: Offres & Positionnement Hybride (Recruteurs & Clients PME) */}
      <section id="offres" className="border-b border-[#DDD7CD] bg-[#F5F3EF] scroll-mt-16">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-[#C7391E]">
                {isEn
                  ? 'Bridge Profile · Recruiters & SME Clients'
                  : 'Profil « Pont » · Recruteurs & Clients PME'}
              </p>
              <SplitHeadline
                key={`offers-h2-${lang}`}
                as="h2"
                text={
                  isEn
                    ? 'How we can work together right away'
                    : 'Comment nous pouvons collaborer dès maintenant'
                }
                className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#060302]"
                style={{ textWrap: 'balance' }}
              />
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#464C43]">
                {isEn
                  ? 'A rare bridge profile speaking both field networks & Tier-2 support and modern UX/UI, web engineering, and SOC L1 security.'
                  : 'Un profil rare qui parle aussi bien le langage du terrain réseau et du support niveau 2 que celui du design UX/UI, du code web et de la sécurité SOC L1.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
              {/* Segmented Audience Switcher */}
              <div
                role="tablist"
                aria-label={isEn ? 'Choose your profile' : 'Choisir votre profil'}
                className="inline-flex items-center gap-1 rounded-lg bg-[#EAE6DF] p-1"
              >
                {(
                  [
                    { id: 'recruteurs', label: isEn ? 'Recruiters & IT' : 'Recruteurs & ESN' },
                    { id: 'clients', label: isEn ? 'SME Clients' : 'Clients & PME' },
                  ] as const
                ).map((tab) => {
                  const isActive = audience === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setAudience(tab.id)}
                      className={`relative px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E] ${
                        isActive ? 'text-white' : 'text-[#464C43] hover:text-[#060302]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="offerAudienceBg"
                          transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                          className="absolute inset-0 rounded-md bg-[#060302]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {audience === 'recruteurs' && onOpenRecruiterBrief && (
                <button
                  type="button"
                  onClick={onOpenRecruiterBrief}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC3] bg-white px-3.5 py-2 text-xs font-medium text-[#060302] hover:border-[#C7391E] hover:text-[#C7391E] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{isEn ? '60s Brief' : 'Fiche 60s'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={audience}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EASE_SWISS }}
              className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {visibleOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="rounded-2xl border border-[#DDD7CD] bg-white p-6 sm:p-7 flex flex-col justify-between hover:border-[#B4AB9D] transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-[#C7391E]">{offer.number}.</span>
                      <span className="text-[#6B665D] text-right">{offer.format}</span>
                    </div>
                    <h3 className="mt-3 font-display text-lg sm:text-xl font-bold tracking-tight text-[#060302]">
                      {offer.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#464C43]">
                      {offer.subtitle}
                    </p>
                    <ul className="mt-5 space-y-2.5 border-t border-[#EFECE6] pt-4 text-xs sm:text-sm text-[#060302]">
                      {offer.deliverables.map((item, idx) => (
                        <li key={idx} className="leading-snug flex items-start gap-2">
                          <span className="font-mono text-[#C7391E] mt-0.5">—</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#EFECE6] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectOfferCta(offer.ctaSubject, false)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#060302] hover:text-[#C7391E] transition-colors whitespace-nowrap"
                    >
                      <span>{offer.ctaLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectOfferCta(offer.ctaSubject, true)}
                      className="text-xs font-medium text-[#464C43] hover:text-[#060302] underline underline-offset-4 whitespace-nowrap"
                    >
                      Appel 15 min
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Journal Technique (Build in Public) & Preuves / Recommandations */}
      <section className="border-b border-[#DDD7CD] bg-white">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24 space-y-16">
          {/* Build in Public Strip */}
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="font-mono text-xs text-[#C7391E]">
                  {isEn ? 'Notebook · Behind the scenes' : 'Carnet de bord · En coulisses'}
                </p>
                <SplitHeadline
                  key={`journal-h2-${lang}`}
                  as="h2"
                  text={
                    isEn
                      ? 'What I’m learning and building week by week'
                      : 'Ce que j’apprends et ce que je construis semaine après semaine'
                  }
                  className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#060302]"
                  style={{ textWrap: 'balance' }}
                />
              </div>
              <p className="text-xs text-[#464C43] max-w-xs">
                {isEn
                  ? 'Real field lessons from my projects and labs—each note is ready to read here or share.'
                  : 'Des retours concrets tirés de mes projets et de mes labs — sans filtre et en toute simplicité.'}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: 3 selectable notes */}
              <div className="lg:col-span-5 space-y-3">
                {BUILD_IN_PUBLIC_ENTRIES.map((entry) => {
                  const isSelected = expandedNoteId === entry.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => setExpandedNoteId(entry.id)}
                      className={`w-full text-left rounded-xl border p-4 transition-colors ${
                        isSelected
                          ? 'bg-[#060302] border-[#060302] text-white'
                          : 'bg-[#FAF9F7] border-[#E5E0D8] text-[#060302] hover:border-[#B4AB9D]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className={isSelected ? 'text-[#C7391E]' : 'text-[#57261B]'}>
                          {entry.tag}
                        </span>
                        <span className={isSelected ? 'text-[#B4AB9D]' : 'text-[#6B665D]'}>
                          {entry.date} · {entry.readingTime}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-base font-bold leading-snug">
                        {entry.title}
                      </h3>
                      <p
                        className={`mt-1.5 text-xs leading-relaxed ${
                          isSelected ? 'text-[#D8D2C7]' : 'text-[#464C43]'
                        }`}
                      >
                        {entry.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right: Full readable note + 1-click LinkedIn copy */}
              <div className="lg:col-span-7">
                {BUILD_IN_PUBLIC_ENTRIES.filter((e) => e.id === expandedNoteId).map((entry) => {
                  const isCopied = copiedNoteId === entry.id;
                  return (
                    <motion.article
                      key={entry.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: EASE_SWISS }}
                      className="rounded-2xl border border-[#DDD7CD] bg-[#FAF9F7] p-6 sm:p-8 space-y-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] pb-4">
                        <div className="inline-flex items-center gap-2 text-xs text-[#464C43]">
                          <BookOpen className="h-4 w-4 text-[#C7391E]" />
                          <span className="font-mono">{entry.date}</span>
                          <span aria-hidden="true">·</span>
                          <span>{entry.tag}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyLinkedinDraft(entry)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC3] bg-white px-3 py-1.5 text-xs font-medium text-[#060302] hover:border-[#C7391E] hover:text-[#C7391E] transition-colors whitespace-nowrap shrink-0"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#40A84A]" />
                              <span>Post LinkedIn copié</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copier le post LinkedIn</span>
                            </>
                          )}
                        </button>
                      </div>

                      <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#060302]">
                        {entry.title}
                      </h3>

                      <div className="space-y-3.5 text-sm leading-relaxed text-[#464C43]">
                        {entry.content.map((paragraph, i) => (
                          <p key={i}>{paragraph}</p>
                        ))}
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Verified Proof & Authentic User-Managed Recommendations */}
          <div className="pt-12 border-t border-[#E5E0D8] grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="font-mono text-xs text-[#C7391E]">Crédibilité &amp; garanties</p>
              <h3 className="font-display text-2xl font-bold tracking-tight text-[#060302]">
                Preuves vérifiables de fiabilité
              </h3>
              <dl className="divide-y divide-[#E5E0D8] border-t border-[#E5E0D8]">
                {VERIFIED_TRUST_PILLARS.map((pillar) => (
                  <div key={pillar.label} className="py-4">
                    <dt className="text-sm font-semibold text-[#060302]">{pillar.label}</dt>
                    <dd className="mt-1 text-xs sm:text-sm leading-relaxed text-[#464C43]">
                      {pillar.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-[#C7391E]">Preuve sociale</p>
                  <h3 className="font-display text-2xl font-bold tracking-tight text-[#060302]">
                    Recommandations clients &amp; collègues
                  </h3>
                </div>
                {isAdmin && (
                  <Magnetic strength={0.18}>
                    <button
                      type="button"
                      onClick={() => setShowRecForm((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC3] bg-white px-3.5 py-2 text-xs font-medium text-[#060302] hover:border-[#C7391E] hover:text-[#C7391E] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Ajouter une recommandation</span>
                    </button>
                  </Magnetic>
                )}
              </div>

              <AnimatePresence>
                {isAdmin && showRecForm && (
                  <motion.form
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    onSubmit={handleRecommendationSubmit}
                    className="rounded-xl border border-[#DDD7CD] bg-[#FAF9F7] p-5 space-y-3"
                  >
                    {recError && (
                      <p
                        role="alert"
                        className="rounded-lg border border-[#C7391E]/30 bg-[#C7391E]/10 px-3 py-2 text-xs font-medium text-[#57261B]"
                      >
                        {recError}
                      </p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={recAuthor}
                        onChange={(e) => setRecAuthor(e.target.value)}
                        placeholder="Nom de la personne (ex. ancien responsable, client)"
                        className="rounded-lg border border-[#D8D2C7] bg-white px-3 py-2 text-xs text-[#060302] focus:border-[#C7391E] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={recRole}
                        onChange={(e) => setRecRole(e.target.value)}
                        placeholder="Fonction / entreprise"
                        className="rounded-lg border border-[#D8D2C7] bg-white px-3 py-2 text-xs text-[#060302] focus:border-[#C7391E] focus:outline-none"
                      />
                    </div>
                    <input
                      type="text"
                      value={recContext}
                      onChange={(e) => setRecContext(e.target.value)}
                      placeholder="Contexte (ex. Recommandation LinkedIn, Projet PME, Support N2)"
                      className="w-full rounded-lg border border-[#D8D2C7] bg-white px-3 py-2 text-xs text-[#060302] focus:border-[#C7391E] focus:outline-none"
                    />
                    <textarea
                      required
                      rows={3}
                      value={recQuote}
                      onChange={(e) => setRecQuote(e.target.value)}
                      placeholder="Collez ici une recommandation authentique reçue d’un collègue, formateur ou client..."
                      className="w-full rounded-lg border border-[#D8D2C7] bg-white px-3 py-2 text-xs text-[#060302] focus:border-[#C7391E] focus:outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowRecForm(false)}
                        className="rounded-lg border border-[#D4CEC3] bg-white px-3.5 py-2 text-xs font-medium text-[#464C43]"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#C7391E] px-4 py-2 text-xs font-medium text-white hover:bg-[#57261B] transition-colors"
                      >
                        Publier
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {recommendations.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D4CEC3] bg-[#FAF9F7] p-6 space-y-2">
                  <p className="text-sm font-semibold text-[#060302]">
                    Recommandations vérifiées sur demande
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#464C43]">
                    {isAdmin
                      ? 'Aucun témoignage fictif n’est affiché ici. Ajoutez vos vraies recommandations de clients, responsables ou formateurs : elles sont enregistrées dans votre base sécurisée.'
                      : 'Aucun témoignage fictif n’est affiché sur ce portfolio. Des références professionnelles vérifiables (support N2, terrain télécom et formations) sont communiquées directement lors d’un entretien.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {recommendations.map((rec) => (
                    <blockquote
                      key={rec.id}
                      className="rounded-2xl border border-[#DDD7CD] bg-[#FAF9F7] p-5 flex flex-col justify-between gap-4"
                    >
                      <p className="text-sm leading-relaxed text-[#060302]">
                        « {rec.quote} »
                      </p>
                      <footer className="flex items-end justify-between gap-2 border-t border-[#E5E0D8] pt-3">
                        <div>
                          <p className="text-xs font-semibold text-[#060302]">{rec.author}</p>
                          <p className="text-[11px] text-[#464C43]">
                            {rec.role} · {rec.context}
                          </p>
                        </div>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => void onRemoveRecommendation(rec.id)}
                            aria-label={`Supprimer la recommandation de ${rec.author}`}
                            className="text-[#8A8276] hover:text-[#C7391E] transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </footer>
                    </blockquote>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
