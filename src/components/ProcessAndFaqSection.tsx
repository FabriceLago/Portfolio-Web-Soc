import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, ChevronDown } from 'lucide-react';
import { Language } from '../i18n/translations';
import { EASE_SWISS, Magnetic, SplitHeadline } from './MotionPrimitives';

interface ProcessAndFaqSectionProps {
  lang: Language;
  onBookCall: (subject: string) => void;
}

const PROCESS_STEPS = [
  {
    number: '01',
    durationFr: 'Jour 1–2',
    durationEn: 'Day 1–2',
    titleFr: 'Diagnostic & cadrage',
    titleEn: 'Discovery & Scoping',
    descFr:
      'Échange de 15 à 30 min pour clarifier vos objectifs, vos utilisateurs et vos contraintes. Vous repartez avec un périmètre écrit clair et un devis transparent.',
    descEn:
      'A focused 15–30 min call to align on goals, users, and constraints. You receive a clear written scope and milestone plan.',
    deliverableFr: 'Cahier léger + planning validé',
    deliverableEn: 'Written scope + clear timeline',
  },
  {
    number: '02',
    durationFr: 'Semaine 1',
    durationEn: 'Week 1',
    titleFr: 'Maquette UX/UI interactive',
    titleEn: 'Interactive UX/UI Prototype',
    descFr:
      'Architecture des écrans, hiérarchie visuelle et parcours mobile validés ensemble avant d’écrire la moindre ligne de code complexe.',
    descEn:
      'Screen architecture, visual hierarchy, and mobile user flows validated together before heavy engineering begins.',
    deliverableFr: 'Écrans clés & identité validés',
    deliverableEn: 'Approved layouts & design tokens',
  },
  {
    number: '03',
    durationFr: 'Semaines 2–4',
    durationEn: 'Weeks 2–4',
    titleFr: 'Développement & sécurité',
    titleEn: 'Engineering & Security',
    descFr:
      'Code propre en React, Angular, TypeScript ou .NET/SQL, accès sécurisés, performances testées et démos régulières en ligne à chaque étape.',
    descEn:
      'Clean React, Angular, TypeScript, or .NET/SQL code with security hygiene, speed checks, and live staging demos along the way.',
    deliverableFr: 'Prévisualisation en direct',
    deliverableEn: 'Live preview staging link',
  },
  {
    number: '04',
    durationFr: 'Livraison & après',
    durationEn: 'Launch & Beyond',
    titleFr: 'Mise en ligne & autonomie',
    titleEn: 'Launch & Handover',
    descFr:
      'Déploiement sécurisé, documentation claire pour votre équipe et suivi post-livraison. Vous restez 100 % propriétaire de votre code et de vos accès.',
    descEn:
      'Secure deployment, clear handover documentation, and post-launch follow-up. You own 100% of your code and credentials.',
    deliverableFr: 'Code source + guide d’utilisation',
    deliverableEn: 'Full source code + handover guide',
  },
];

const FAQ_ITEMS = [
  {
    qFr: 'Suis-je propriétaire à 100 % du code source et du nom de domaine ?',
    qEn: 'Do I own 100% of the source code and domain name?',
    aFr: 'Oui, intégralement. Dès la livraison finale, le dépôt Git, le domaine, l’hébergement et tous les accès sont à votre nom — aucune dépendance cachée.',
    aEn: 'Yes, completely. Upon delivery, the Git repository, domain, hosting, and all credentials belong directly to you with zero lock-in.',
  },
  {
    qFr: 'Comment se déroule la facturation pour un projet PME ?',
    qEn: 'How does billing work for SME client projects?',
    aFr: 'De manière simple et transparente par jalons : un acompte au démarrage (30 %), un palier à la validation de la maquette / bêta (40 %) et le solde à la mise en ligne (30 %).',
    aEn: 'Simple milestone-based billing: 30% kickoff deposit, 40% upon prototype/staging approval, and 30% at launch.',
  },
  {
    qFr: 'Êtes-vous disponible pour un CDI ou une mission longue en entreprise ?',
    qEn: 'Are you available for full-time employment or long-term IT contracts?',
    aFr: 'Oui. Je suis ouvert aux postes CDI et missions en Développement Web, UX/UI ou Cybersécurité SOC L1 en province de Liège, Wallonie, Bruxelles ou en hybride (permis B + véhicule personnel).',
    aEn: 'Yes. I am open to full-time roles and long-term missions in Web Development, UX/UI, or SOC L1 Cybersecurity across Liège, Wallonia, Brussels, or hybrid.',
  },
  {
    qFr: 'Quels sont vos délais moyens pour un site vitrine ou un outil interne ?',
    qEn: 'What are typical turnaround times for a website or internal tool?',
    aFr: 'Comptez généralement 2 à 4 semaines pour un site vitrine PME sur mesure et 4 à 8 semaines pour une application métier avec base de données, avec des points d’étape chaque semaine.',
    aEn: 'Typically 2–4 weeks for a bespoke SME website and 4–8 weeks for a database-backed internal tool, with weekly live check-ins.',
  },
  {
    qFr: 'Proposez-vous un suivi ou de la maintenance après la mise en ligne ?',
    qEn: 'Do you provide maintenance and support after launch?',
    aFr: 'Oui : je reste joignable pour les évolutions, mises à jour de sécurité et sauvegardes, soit ponctuellement à la demande, soit via un petit forfait mensuel sans engagement lourd.',
    aEn: 'Yes—I remain available for updates, security checks, and improvements either on demand or via a light monthly care plan.',
  },
];

export const ProcessAndFaqSection: React.FC<ProcessAndFaqSectionProps> = ({
  lang,
  onBookCall,
}) => {
  const isEn = lang === 'en';
  const [activeStep, setActiveStep] = useState<number>(0);
  const [openFaq, setOpenFaq] = useState<number>(0);

  return (
    <section
      id="methode"
      className="border-b border-[#DDD7CD] bg-white scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24 space-y-20">
        {/* Part 1: 4-Step Method */}
        <div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-[#C7391E]">
                {isEn ? 'Method & Execution · Zero Surprises' : 'Méthode de travail · Zéro surprise'}
              </p>
              <SplitHeadline
                key={`method-h2-${lang}`}
                as="h2"
                text={
                  isEn
                    ? 'How we go from first call to a reliable launch in 4 clear steps'
                    : 'Comment nous passons du premier échange à la mise en ligne en 4 étapes'
                }
                className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#060302]"
                style={{ textWrap: 'balance' }}
              />
            </div>

            <Magnetic strength={0.18}>
              <button
                type="button"
                onClick={() =>
                  onBookCall(
                    isEn ? 'Step 01 — 15 min Scoping Call' : 'Étape 01 — Appel de cadrage 15 min'
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg bg-[#060302] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#C7391E] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
              >
                <Calendar className="h-3.5 w-3.5" />
                <span>{isEn ? 'Start at Step 01 (15 min)' : 'Démarrer à l’étape 01 (15 min)'}</span>
              </button>
            </Magnetic>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PROCESS_STEPS.map((step, idx) => {
              const isSelected = activeStep === idx;
              return (
                <motion.button
                  key={step.number}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  onMouseEnter={() => setActiveStep(idx)}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_SWISS }}
                  className={`text-left rounded-2xl border p-6 flex flex-col justify-between transition-colors ${
                    isSelected
                      ? 'bg-[#060302] border-[#060302] text-white'
                      : 'bg-[#FAF9F7] border-[#DDD7CD] text-[#060302] hover:border-[#B4AB9D]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-xs">
                      <span className="text-[#C7391E] font-semibold">{step.number}.</span>
                      <span className={isSelected ? 'text-[#B4AB9D]' : 'text-[#6B665D]'}>
                        {isEn ? step.durationEn : step.durationFr}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold tracking-tight">
                      {isEn ? step.titleEn : step.titleFr}
                    </h3>
                    <p
                      className={`mt-2.5 text-xs sm:text-sm leading-relaxed ${
                        isSelected ? 'text-[#D8D2C7]' : 'text-[#464C43]'
                      }`}
                    >
                      {isEn ? step.descEn : step.descFr}
                    </p>
                  </div>

                  <p
                    className={`mt-5 pt-3 border-t font-mono text-[11px] ${
                      isSelected
                        ? 'border-white/15 text-[#40A84A]'
                        : 'border-[#E5E0D8] text-[#57261B]'
                    }`}
                  >
                    {isEn ? step.deliverableEn : step.deliverableFr}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Part 2: Anti-Objection FAQ */}
        <div className="pt-12 border-t border-[#E5E0D8] grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-3">
            <p className="font-mono text-xs text-[#C7391E]">
              {isEn ? 'FAQ · Straight Answers' : 'Questions fréquentes'}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#060302]">
              {isEn
                ? 'Answers before we even hop on a call'
                : 'Les réponses directes avant de me contacter'}
            </h3>
            <p className="text-sm leading-relaxed text-[#464C43]">
              {isEn
                ? 'Ownership, milestones, timelines, mobility in Belgium: everything is clear upfront.'
                : 'Propriété du code, jalons, délais, mobilité en Belgique : tout est posé clairement dès le départ.'}
            </p>
          </div>

          <div className="lg:col-span-8 border-t border-[#E5E0D8] divide-y divide-[#E5E0D8]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.qFr} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left group"
                  >
                    <span className="font-display text-base sm:text-lg font-bold text-[#060302] group-hover:text-[#C7391E] transition-colors">
                      {isEn ? item.qEn : item.qFr}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      className="shrink-0"
                    >
                      <ChevronDown
                        className={`h-5 w-5 ${isOpen ? 'text-[#C7391E]' : 'text-[#464C43]'}`}
                      />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.p
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.24, ease: EASE_SWISS }}
                        className="mt-3 text-sm leading-relaxed text-[#464C43] max-w-2xl"
                      >
                        {isEn ? item.aEn : item.aFr}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
