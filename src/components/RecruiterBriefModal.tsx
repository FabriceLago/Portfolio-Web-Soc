import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Download, Printer, X } from 'lucide-react';
import { CV_FILE_PATH, PROFILE } from '../data/portfolioData';
import { Language } from '../i18n/translations';

interface RecruiterBriefModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

const EASE_SWISS = [0.16, 1, 0.3, 1] as const;

export const RecruiterBriefModal: React.FC<RecruiterBriefModalProps> = ({
  isOpen,
  lang,
  onClose,
}) => {
  const isEn = lang === 'en';
  const [copiedSummary, setCopiedSummary] = useState(false);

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

  const plainSummaryText = isEn
    ? `FABRICE LAGO — 60s Recruiter Brief
Target roles: Web Developer (.NET / Angular / React), UX/UI Designer, SOC L1 Cybersecurity Analyst
Location: Flémalle-Grande, Liège (Belgium) · EU Citizen · Driver's license B + own car
Languages: French (native), English (A2, progressing) · Availability: to be agreed

Key Proof:
- 19 years in IT, telecom networks & field diagnostics (6+ on-site interventions/day)
- 7 years Tier-2 Helpdesk Incident Management (T-Europe, Herstal)
- 2026 Google Cybersecurity Certificate & Google AI Certificate + Microsoft Cybersecurity Analyst (in progress)
- Web Developer & UX/UI Designer training (IFAPME Liège, 2025–2027) · .NET/Angular (Technofutur TIC) · Computer Science Degree (INPRES)

Featured projects: bastionSOC (SOC L1 triage console), Cyberland (interactive cyber labs), FieldPulse (.NET/Angular field portal)
Contact: ${PROFILE.email} · ${PROFILE.phone}`
    : `FABRICE LAGO — Synthèse Recruteur (60 secondes)
Postes visés : Développeur Web (.NET / Angular / React), Designer UX/UI, Analyste Cybersécurité SOC L1
Localisation : Flémalle-Grande, Liège (Belgique) · Nationalité belge (UE) · Permis B + véhicule
Langues : Français (natif), Anglais (A2, en progression) · Disponibilité : à convenir

Repères clés :
- 19 ans d’expérience IT, réseaux télécom & terrain (+6 interventions/jour en autonomie)
- 7 ans en gestion d’incidents support niveau 2 (T-Europe, Herstal)
- Certificat Google Cybersécurité (2026), Certificat Google IA (2026) & Microsoft Cybersecurity Analyst (en cours)
- Formation Développeur Web & UX/UI (IFAPME Liège, 2025–2027) · .NET/Angular (Technofutur TIC) · Graduat Informatique (INPRES)

Projets phares : bastionSOC (console triage SOC L1), Cyberland (labs cybersécurité), FieldPulse (portail terrain .NET/Angular)
Contact : ${PROFILE.email} · ${PROFILE.phone}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(plainSummaryText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="recruiter-brief-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060302]/75 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="recruiter-brief-title"
          onClick={onClose}
        >
          <motion.div
            key="recruiter-brief-panel"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.26, ease: EASE_SWISS }}
            className="w-full max-w-3xl rounded-2xl bg-white border border-[#DDD7CD] overflow-hidden my-auto max-h-[90vh] flex flex-col text-[#060302]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] px-6 py-4 bg-[#FAF9F7] shrink-0">
              <div>
                <p className="font-mono text-[11px] text-[#C7391E]">
                  {isEn ? '60-Second Executive Brief' : 'Fiche Synthèse Recruteur · 60 secondes'}
                </p>
                <h2
                  id="recruiter-brief-title"
                  className="font-display text-xl font-bold text-[#060302]"
                >
                  {PROFILE.fullName}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC3] bg-white px-3 py-1.5 text-xs font-medium text-[#060302] hover:border-[#C7391E] hover:text-[#C7391E] transition-colors whitespace-nowrap"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#40A84A]" />
                      <span>{isEn ? 'Brief copied' : 'Synthèse copiée'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{isEn ? 'Copy for hiring manager' : 'Copier pour un manager'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC3] bg-white px-3 py-1.5 text-xs font-medium text-[#060302] hover:border-[#060302] transition-colors whitespace-nowrap"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Print' : 'Imprimer'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={isEn ? 'Close recruiter brief' : 'Fermer la fiche synthèse'}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDD7CD] bg-white text-[#464C43] hover:bg-[#060302] hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-[#EFECE6] pb-5 text-xs">
                <div>
                  <p className="text-[#6B665D]">{isEn ? 'Target roles' : 'Postes visés'}</p>
                  <p className="mt-1 font-semibold text-[#060302]">
                    {isEn
                      ? 'Web Dev · UX/UI · SOC L1 Analyst'
                      : 'Dév. Web · UX/UI · Analyste SOC L1'}
                  </p>
                </div>
                <div>
                  <p className="text-[#6B665D]">{isEn ? 'Location & mobility' : 'Zone & mobilité'}</p>
                  <p className="mt-1 font-semibold text-[#060302]">
                    Liège / Wallonie · {isEn ? 'Car + EU Citizen' : 'Permis B + UE'}
                  </p>
                </div>
                <div>
                  <p className="text-[#6B665D]">{isEn ? 'Direct contact' : 'Contact direct'}</p>
                  <p className="mt-1 font-mono font-medium text-[#060302]">{PROFILE.phone}</p>
                  <p className="text-[#464C43]">{PROFILE.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2.5">
                  <h3 className="font-display text-sm font-bold text-[#060302]">
                    {isEn ? 'Core Technical Stack' : 'Socle technique opérationnel'}
                  </h3>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-[#464C43] list-disc pl-4">
                    <li>
                      <strong className="text-[#060302]">Web &amp; UX/UI :</strong> React, Angular,
                      TypeScript, .NET / C#, SQL, HTML5/CSS3, WCAG AA
                    </li>
                    <li>
                      <strong className="text-[#060302]">SOC L1 &amp; SIEM :</strong> Splunk, Google
                      Chronicle, Microsoft Sentinel, Defender, Entra ID, Suricata, Wireshark
                    </li>
                    <li>
                      <strong className="text-[#060302]">IT &amp; Réseaux :</strong> 19 ans de terrain
                      (TCP/IP, fibre, VDSL, VoIP, Windows 11, Citrix, Linux CLI)
                    </li>
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-display text-sm font-bold text-[#060302]">
                    {isEn ? 'Credentials & Track Record' : 'Formations & parcours vérifié'}
                  </h3>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-[#464C43] list-disc pl-4">
                    <li>IFAPME Liège — Développeur Web &amp; Designer UX/UI (2025–2027)</li>
                    <li>Google Cybersecurity Certificate &amp; Google AI (2026)</li>
                    <li>Microsoft Cybersecurity Analyst (Coursera, en cours)</li>
                    <li>7 ans Support Niveau 2 (T-Europe) · 12 ans Télécom (Janssens &amp; indépendant)</li>
                  </ul>
                </div>
              </div>

              <div className="rounded-xl bg-[#FAF9F7] border border-[#E5E0D8] p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-[#464C43]">
                  <span className="font-semibold text-[#060302]">
                    {isEn ? 'Flagship demos in this portfolio:' : 'Projets clés démontrables :'}
                  </span>{' '}
                  bastionSOC · Cyberland · FieldPulse · SentinelBoard
                </div>
                <a
                  href={CV_FILE_PATH}
                  download="CV_Fabrice_Lago.pdf"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#C7391E] px-4 py-2 text-xs font-medium text-white hover:bg-[#57261B] transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Download official CV (PDF)' : 'Télécharger le CV officiel'}</span>
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
