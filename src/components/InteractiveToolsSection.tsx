import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Calculator,
  Calendar,
  Check,
  Download,
  ShieldCheck,
} from 'lucide-react';
import { Language } from '../i18n/translations';
import { EASE_SWISS, Magnetic, SplitHeadline } from './MotionPrimitives';
import { VerifiedEstimateResponse, verifyEstimateServer } from '../services/apiClient';

interface InteractiveToolsSectionProps {
  lang: Language;
  onSendToContact: (subject: string, prefillNote: string, openBooking: boolean) => void;
}

type ToolTab = 'estimator' | 'audit';

interface ProjectTypeOption {
  id: 'vitrine' | 'metier' | 'refonte';
  labelFr: string;
  labelEn: string;
  baseMin: number;
  baseMax: number;
  baseWeeks: [number, number];
}

const PROJECT_TYPES: ProjectTypeOption[] = [
  {
    id: 'vitrine',
    labelFr: 'Site vitrine PME & identité web',
    labelEn: 'SME Business Website & Identity',
    baseMin: 1200,
    baseMax: 2400,
    baseWeeks: [2, 4],
  },
  {
    id: 'metier',
    labelFr: 'Application métier / portail interne',
    labelEn: 'Custom Web App / Internal Portal',
    baseMin: 2800,
    baseMax: 5500,
    baseWeeks: [4, 8],
  },
  {
    id: 'refonte',
    labelFr: 'Refonte UX/UI & audit technique',
    labelEn: 'UX/UI Redesign & Tech Audit',
    baseMin: 950,
    baseMax: 1900,
    baseWeeks: [1, 3],
  },
];

interface AddonOption {
  id: string;
  labelFr: string;
  labelEn: string;
  addMin: number;
  addMax: number;
}

const ADDONS: AddonOption[] = [
  {
    id: 'ux',
    labelFr: 'Maquettes UX/UI sur mesure & accessibilité WCAG AA',
    labelEn: 'Custom UX/UI system & WCAG AA accessibility',
    addMin: 400,
    addMax: 700,
  },
  {
    id: 'seo',
    labelFr: 'SEO local optimisé (Liège / Wallonie + JSON-LD)',
    labelEn: 'Local SEO optimization & Schema.org JSON-LD',
    addMin: 250,
    addMax: 450,
  },
  {
    id: 'backend',
    labelFr: 'API .NET / base SQL & espace sécurisé',
    labelEn: '.NET API / SQL database & authenticated area',
    addMin: 750,
    addMax: 1400,
  },
  {
    id: 'security',
    labelFr: 'Revue d’hygiène sécurité, sauvegardes & documentation',
    labelEn: 'Security hygiene review, backups & handover docs',
    addMin: 300,
    addMax: 550,
  },
];

type PaceId = 'standard' | 'fast' | 'phased';

const PACES: { id: PaceId; labelFr: string; labelEn: string; mult: number }[] = [
  { id: 'standard', labelFr: 'Standard', labelEn: 'Standard', mult: 1 },
  { id: 'fast', labelFr: 'Prioritaire', labelEn: 'Fast-track', mult: 1.15 },
  { id: 'phased', labelFr: 'Par jalons', labelEn: 'Phased milestones', mult: 1 },
];

type AuditAnswer = 'yes' | 'partial' | 'no';

interface AuditQuestion {
  id: string;
  titleFr: string;
  titleEn: string;
  adviceFr: string;
  adviceEn: string;
}

const AUDIT_QUESTIONS: AuditQuestion[] = [
  {
    id: 'https',
    titleFr: 'Site en HTTPS avec mises à jour régulières (CMS / dépendances)',
    titleEn: 'HTTPS enforced with regular CMS/dependency updates',
    adviceFr: 'Activer HTTPS strict (HSTS) et planifier un calendrier mensuel de mises à jour critiques.',
    adviceEn: 'Enforce strict HTTPS (HSTS) and schedule monthly critical dependency updates.',
  },
  {
    id: 'mfa',
    titleFr: 'Authentification multifacteur (MFA) activée sur les comptes admin & e-mail',
    titleEn: 'Multi-factor authentication (MFA) enabled on admin & email accounts',
    adviceFr: 'Déployer la MFA (Entra ID / Authenticator) sur tous les comptes d’administration et messageries.',
    adviceEn: 'Roll out MFA (Entra ID / Authenticator) across all admin panels and corporate mail.',
  },
  {
    id: 'backups',
    titleFr: 'Sauvegardes automatiques hors site testées récemment',
    titleEn: 'Automated off-site backups tested recently',
    adviceFr: 'Mettre en place une sauvegarde quotidienne externalisée avec un test de restauration trimestriel.',
    adviceEn: 'Set up daily off-site backups with a quarterly restore verification drill.',
  },
  {
    id: 'mobile',
    titleFr: 'Site rapide et parfaitement lisible sur smartphone (sans zoom)',
    titleEn: 'Fast loading and cleanly readable on mobile devices',
    adviceFr: 'Optimiser les images, les contrastes WCAG AA et les zones tactiles sur mobile pour éviter l’abandon.',
    adviceEn: 'Optimize images, WCAG AA contrast, and mobile touch targets to stop visitor drop-offs.',
  },
  {
    id: 'conversion',
    titleFr: 'Offre claire et contact/devis accessible en moins de 2 clics',
    titleEn: 'Clear value proposition with contact/quote within 2 clicks',
    adviceFr: 'Clarifier votre proposition de valeur au-dessus de la ligne de flottaison et simplifier la prise de rendez-vous.',
    adviceEn: 'Clarify your above-the-fold positioning and reduce friction in your booking/contact flow.',
  },
  {
    id: 'access',
    titleFr: 'Comptes individuels sans mots de passe partagés entre collègues',
    titleEn: 'Individual user accounts with no shared team passwords',
    adviceFr: 'Appliquer le principe du moindre privilège avec des comptes nommés et un gestionnaire de mots de passe.',
    adviceEn: 'Enforce least-privilege named accounts backed by a team password manager.',
  },
];

export const InteractiveToolsSection: React.FC<InteractiveToolsSectionProps> = ({
  lang,
  onSendToContact,
}) => {
  const isEn = lang === 'en';
  const [activeTab, setActiveTab] = useState<ToolTab>('estimator');

  // Estimator state
  const [projectType, setProjectType] = useState<ProjectTypeOption['id']>('vitrine');
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['ux', 'seo']);
  const [pace, setPace] = useState<PaceId>('standard');
  const [verifiedQuote, setVerifiedQuote] = useState<VerifiedEstimateResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    verifyEstimateServer({ projectType, addons: selectedAddons, pace })
      .then((res) => {
        if (!cancelled) setVerifiedQuote(res);
      })
      .catch(() => {
        if (!cancelled) setVerifiedQuote(null);
      });
    return () => {
      cancelled = true;
    };
  }, [projectType, selectedAddons, pace]);

  // Security & Web Audit state
  const [answers, setAnswers] = useState<Record<string, AuditAnswer>>({
    https: 'yes',
    mfa: 'partial',
    backups: 'no',
    mobile: 'partial',
    conversion: 'partial',
    access: 'no',
  });

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const estimate = useMemo(() => {
    const base = PROJECT_TYPES.find((p) => p.id === projectType) ?? PROJECT_TYPES[0];
    const paceObj = PACES.find((p) => p.id === pace) ?? PACES[0];
    const addonObjs = ADDONS.filter((a) => selectedAddons.includes(a.id));

    const minRaw = base.baseMin + addonObjs.reduce((sum, a) => sum + a.addMin, 0);
    const maxRaw = base.baseMax + addonObjs.reduce((sum, a) => sum + a.addMax, 0);

    const minEuro = Math.round((minRaw * paceObj.mult) / 50) * 50;
    const maxEuro = Math.round((maxRaw * paceObj.mult) / 50) * 50;
    const extraWeeks = selectedAddons.includes('backend') ? 2 : selectedAddons.length >= 3 ? 1 : 0;
    const minWeeks = Math.max(1, base.baseWeeks[0] + (pace === 'fast' ? 0 : extraWeeks > 0 ? 1 : 0));
    const maxWeeks = base.baseWeeks[1] + extraWeeks;

    return {
      base,
      paceObj,
      addonObjs,
      minEuro,
      maxEuro,
      minWeeks,
      maxWeeks,
    };
  }, [projectType, selectedAddons, pace]);

  const auditResult = useMemo(() => {
    const maxPoints = AUDIT_QUESTIONS.length * 2;
    let earned = 0;
    const weakItems: AuditQuestion[] = [];

    for (const q of AUDIT_QUESTIONS) {
      const val = answers[q.id] ?? 'no';
      if (val === 'yes') {
        earned += 2;
      } else if (val === 'partial') {
        earned += 1;
        weakItems.push(q);
      } else {
        weakItems.unshift(q);
      }
    }

    const score = Math.round((earned / maxPoints) * 100);
    const level =
      score >= 80
        ? isEn
          ? 'Strong foundation'
          : 'Base solide'
        : score >= 50
          ? isEn
            ? 'Needs tightening'
            : 'À renforcer'
          : isEn
            ? 'Priority action needed'
            : 'Action prioritaire recommandée';

    return {
      score,
      level,
      topActions: weakItems.slice(0, 3),
    };
  }, [answers, isEn]);

  const handleDownloadAuditReport = () => {
    const lines = [
      isEn
        ? 'WEB & SECURITY HYGIENE EXPRESS AUDIT — Fabrice Lago'
        : 'DIAGNOSTIC EXPRESS HYGIÈNE WEB & SÉCURITÉ PME — Fabrice Lago',
      `Score : ${auditResult.score}/100 (${auditResult.level})`,
      '',
      isEn ? 'Top Priority Actions:' : 'Actions prioritaires recommandées :',
      ...(auditResult.topActions.length > 0
        ? auditResult.topActions.map(
            (q, idx) => `${idx + 1}. ${isEn ? q.adviceEn : q.adviceFr}`
          )
        : [
            isEn
              ? '1. Great baseline! Schedule a light annual security & UX checkup.'
              : '1. Excellente base ! Maintenez une revue UX et sécurité annuelle légère.',
          ]),
      '',
      'Contact : fabricelago153@icloud.com · +32 472 485 563 (Liège, Belgique)',
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'diagnostic-web-securite-fabrice-lago.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="outils" className="border-b border-[#DDD7CD] bg-[#F5F3EF] scroll-mt-16">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#C7391E]">
              {isEn
                ? 'Interactive Client Tools · Instant Clarity'
                : 'Outils interactifs clients · Clarté immédiate'}
            </p>
            <SplitHeadline
              as="h2"
              text={
                isEn
                  ? 'Estimate your project or run a 60-second security & UX check'
                  : 'Estimez votre projet ou testez votre hygiène web & sécurité'
              }
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#060302]"
              style={{ textWrap: 'balance' }}
            />
          </div>

          <div
            role="tablist"
            aria-label={isEn ? 'Choose an interactive tool' : 'Choisir un outil interactif'}
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#EAE6DF] p-1 self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'estimator'}
              onClick={() => setActiveTab('estimator')}
              className={`relative px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'estimator' ? 'text-white' : 'text-[#464C43] hover:text-[#060302]'
              }`}
            >
              {activeTab === 'estimator' && (
                <motion.span
                  layoutId="toolsTabBg"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-md bg-[#060302]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <Calculator className="h-3.5 w-3.5" />
                <span>{isEn ? 'Project Estimator' : 'Estimateur de projet PME'}</span>
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'audit'}
              onClick={() => setActiveTab('audit')}
              className={`relative px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'audit' ? 'text-white' : 'text-[#464C43] hover:text-[#060302]'
              }`}
            >
              {activeTab === 'audit' && (
                <motion.span
                  layoutId="toolsTabBg"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-md bg-[#C7391E]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{isEn ? 'Web & Security Audit' : 'Diagnostic Web & Sécurité'}</span>
              </span>
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'estimator' ? (
            <motion.div
              key="tool-estimator"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: EASE_SWISS }}
              className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left: 3-step Configurator */}
              <div className="lg:col-span-7 rounded-2xl border border-[#DDD7CD] bg-white p-6 sm:p-8 space-y-6">
                <div>
                  <p className="font-mono text-xs text-[#C7391E]">
                    01. {isEn ? 'Project scope' : 'Type de projet'}
                  </p>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {PROJECT_TYPES.map((item) => {
                      const active = projectType === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setProjectType(item.id)}
                          className={`rounded-xl border p-3.5 text-left text-xs font-medium transition-colors ${
                            active
                              ? 'border-[#060302] bg-[#060302] text-white'
                              : 'border-[#DDD7CD] bg-[#FAF9F7] text-[#060302] hover:border-[#C7391E]'
                          }`}
                        >
                          {isEn ? item.labelEn : item.labelFr}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-[#EFECE6] pt-5">
                  <p className="font-mono text-xs text-[#C7391E]">
                    02. {isEn ? 'Included modules' : 'Options souhaitées'}
                  </p>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ADDONS.map((addon) => {
                      const checked = selectedAddons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-left text-xs transition-colors ${
                            checked
                              ? 'border-[#C7391E] bg-[#C7391E]/5 text-[#060302]'
                              : 'border-[#E5E0D8] bg-[#FAF9F7] text-[#464C43] hover:border-[#B4AB9D]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              checked
                                ? 'bg-[#C7391E] border-[#C7391E] text-white'
                                : 'border-[#B4AB9D] bg-white'
                            }`}
                          >
                            {checked && <Check className="h-3 w-3" />}
                          </span>
                          <span className="leading-snug font-medium">
                            {isEn ? addon.labelEn : addon.labelFr}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-[#EFECE6] pt-5">
                  <p className="font-mono text-xs text-[#C7391E]">
                    03. {isEn ? 'Preferred pace' : 'Rythme souhaité'}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {PACES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPace(p.id)}
                        className={`rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${
                          pace === p.id
                            ? 'border-[#060302] bg-[#060302] text-white'
                            : 'border-[#DDD7CD] bg-[#FAF9F7] text-[#464C43] hover:border-[#060302]'
                        }`}
                      >
                        {isEn ? p.labelEn : p.labelFr}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Live Indicative Estimate Card */}
              <div className="lg:col-span-5 rounded-2xl bg-[#060302] text-white p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <p className="font-mono text-xs text-[#B4AB9D]">
                    {isEn ? 'Indicative estimate · Belgium SME' : 'Fourchette indicative · PME Belgique'}
                  </p>
                  <div>
                    <p className="font-mono text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-white">
                      {(verifiedQuote?.minHtva ?? estimate.minEuro).toLocaleString('fr-BE')} € –{' '}
                      {(verifiedQuote?.maxHtva ?? estimate.maxEuro).toLocaleString('fr-BE')} €
                    </p>
                    <p className="mt-1 text-xs text-[#B4AB9D]">
                      {isEn
                        ? `Estimated timeline: ${verifiedQuote?.minWeeks ?? estimate.minWeeks} to ${verifiedQuote?.maxWeeks ?? estimate.maxWeeks} weeks · Excl. VAT`
                        : `Délai estimé : ${verifiedQuote?.minWeeks ?? estimate.minWeeks} à ${verifiedQuote?.maxWeeks ?? estimate.maxWeeks} semaines · HTVA`}
                    </p>
                    {verifiedQuote && (
                      <p className="mt-1.5 font-mono text-[11px] text-[#D8D2C7]">
                        {isEn
                          ? `Incl. 21% Belgian VAT: ${verifiedQuote.minTtc.toLocaleString('fr-BE')} € – ${verifiedQuote.maxTtc.toLocaleString('fr-BE')} € · Ref ${verifiedQuote.quoteSignature}`
                          : `TTC (TVA 21 % BE) : ${verifiedQuote.minTtc.toLocaleString('fr-BE')} € – ${verifiedQuote.maxTtc.toLocaleString('fr-BE')} € · Réf. ${verifiedQuote.quoteSignature}`}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-white/15 pt-4 space-y-2 text-xs text-[#D8D2C7]">
                    <p className="font-semibold text-white">
                      {isEn ? estimate.base.labelEn : estimate.base.labelFr}
                    </p>
                    {estimate.addonObjs.map((a) => (
                      <p key={a.id} className="flex items-start gap-2">
                        <span className="text-[#C7391E]">—</span>
                        <span>{isEn ? a.labelEn : a.labelFr}</span>
                      </p>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <Magnetic strength={0.18} className="w-full">
                    <button
                      type="button"
                      onClick={() =>
                        onSendToContact(
                          `${isEn ? 'Project estimate' : 'Estimation projet'} — ${isEn ? estimate.base.labelEn : estimate.base.labelFr} (${verifiedQuote?.minHtva ?? estimate.minEuro}–${verifiedQuote?.maxHtva ?? estimate.maxEuro} € HTVA${verifiedQuote ? ` · ${verifiedQuote.quoteSignature}` : ''})`,
                          '',
                          false
                        )
                      }
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#C7391E] px-5 py-3 text-sm font-medium text-white hover:bg-[#57261B] transition-colors"
                    >
                      <span>{isEn ? 'Request a tailored quote' : 'Affiner ce devis ensemble'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </Magnetic>
                  <button
                    type="button"
                    onClick={() =>
                      onSendToContact(
                        `${isEn ? '15 min discovery call' : 'Appel 15 min'} — ${isEn ? estimate.base.labelEn : estimate.base.labelFr}`,
                        '',
                        true
                      )
                    }
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-transparent px-5 py-2.5 text-xs font-medium text-white hover:bg-white hover:text-[#060302] transition-colors"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Book 15 min to discuss' : 'Planifier un appel de 15 min'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="tool-audit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: EASE_SWISS }}
              className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left: 6 Interactive Checkpoints */}
              <div className="lg:col-span-7 rounded-2xl border border-[#DDD7CD] bg-white p-6 sm:p-8 divide-y divide-[#EFECE6]">
                {AUDIT_QUESTIONS.map((q, index) => {
                  const current = answers[q.id] ?? 'no';
                  return (
                    <div
                      key={q.id}
                      className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="pr-2">
                        <span className="font-mono text-[11px] text-[#C7391E]">
                          0{index + 1}.
                        </span>
                        <p className="text-xs sm:text-sm font-medium text-[#060302] leading-snug">
                          {isEn ? q.titleEn : q.titleFr}
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-1 rounded-lg bg-[#EFECE6] p-1 shrink-0 self-start sm:self-center">
                        {(
                          [
                            { id: 'yes', fr: 'Oui', en: 'Yes' },
                            { id: 'partial', fr: 'Partiel', en: 'Partial' },
                            { id: 'no', fr: 'Non', en: 'No' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                            }
                            className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                              current === opt.id
                                ? opt.id === 'yes'
                                  ? 'bg-[#40A84A] text-white'
                                  : opt.id === 'partial'
                                    ? 'bg-[#060302] text-white'
                                    : 'bg-[#C7391E] text-white'
                                : 'text-[#464C43] hover:text-[#060302]'
                            }`}
                          >
                            {isEn ? opt.en : opt.fr}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right: Live Score & Priority Action Plan */}
              <div className="lg:col-span-5 rounded-2xl bg-[#060302] text-white p-6 sm:p-8 space-y-6">
                <div>
                  <p className="font-mono text-xs text-[#B4AB9D]">
                    {isEn ? 'Web & Security Hygiene Score' : 'Score d’hygiène web & sécurité'}
                  </p>
                  <div className="mt-2 flex items-baseline justify-between gap-4">
                    <span className="font-mono text-4xl font-bold tabular-nums text-white">
                      {auditResult.score}
                      <span className="text-lg text-[#B4AB9D]">/100</span>
                    </span>
                    <span
                      className={`font-mono text-xs ${
                        auditResult.score >= 80
                          ? 'text-[#40A84A]'
                          : auditResult.score >= 50
                            ? 'text-[#D8D2C7]'
                            : 'text-[#C7391E]'
                      }`}
                    >
                      {auditResult.level}
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full rounded-full bg-white/15 overflow-hidden">
                    <motion.div
                      animate={{ width: `${auditResult.score}%` }}
                      transition={{ duration: 0.35, ease: EASE_SWISS }}
                      className={`h-full ${
                        auditResult.score >= 80 ? 'bg-[#40A84A]' : 'bg-[#C7391E]'
                      }`}
                    />
                  </div>
                </div>

                <div className="border-t border-white/15 pt-4 space-y-3">
                  <p className="text-xs font-semibold text-white">
                    {isEn ? 'Top recommendations' : 'Priorités recommandées'}
                  </p>
                  {auditResult.topActions.length === 0 ? (
                    <p className="text-xs leading-relaxed text-[#D8D2C7]">
                      {isEn
                        ? 'Strong baseline across all 6 checkpoints. Keep quarterly reviews in place.'
                        : 'Excellente hygiène sur les 6 points clés. Continuez vos revues périodiques.'}
                    </p>
                  ) : (
                    <ul className="space-y-2.5 text-xs leading-relaxed text-[#D8D2C7]">
                      {auditResult.topActions.map((item, idx) => (
                        <li key={item.id} className="flex items-start gap-2">
                          <span className="font-mono text-[#C7391E]">0{idx + 1}.</span>
                          <span>{isEn ? item.adviceEn : item.adviceFr}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleDownloadAuditReport}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-transparent px-4 py-2.5 text-xs font-medium text-white hover:bg-white hover:text-[#060302] transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>
                      {isEn ? 'Download action plan (.txt)' : 'Télécharger mon plan d’action (.txt)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSendToContact(
                        `${isEn ? 'Web & Security Audit debrief' : 'Débrief diagnostic Web & Sécurité'} (${auditResult.score}/100)`,
                        '',
                        true
                      )
                    }
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#C7391E] px-5 py-3 text-sm font-medium text-white hover:bg-[#57261B] transition-colors"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>
                      {isEn ? 'Review this score in 15 min' : 'Débriefer ce diagnostic (15 min)'}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
