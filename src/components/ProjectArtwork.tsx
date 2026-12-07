import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ProjectVisualKey } from '../data/portfolioData';
import { EASE_SWISS } from './MotionPrimitives';

interface ProjectArtworkProps {
  visualKey: ProjectVisualKey;
  title?: string;
  imageUrl?: string;
  imageAlt?: string;
  compact?: boolean;
}

export const ProjectArtwork: React.FC<ProjectArtworkProps> = ({
  visualKey,
  title,
  imageUrl,
  imageAlt,
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [activeFeedRow, setActiveFeedRow] = useState(0);

  useEffect(() => {
    if (visualKey !== 'bastionsoc' && visualKey !== 'sentinelboard') return;
    const timer = window.setInterval(() => {
      setActiveFeedRow((prev) => (prev + 1) % 3);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [visualKey]);

  if (imageUrl && !imgFailed) {
    return (
      <motion.div
        initial={{ clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.8 }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: EASE_SWISS }}
        className="relative h-full w-full overflow-hidden bg-[#EAE6DF]"
      >
        <img
          src={imageUrl}
          alt={imageAlt || title || 'Aperçu du projet'}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        />
      </motion.div>
    );
  }

  const paddingClass = compact ? 'p-4 sm:p-5' : 'p-6 sm:p-7';

  if (visualKey === 'bastionsoc') {
    const feedRows = [
      { source: 'Suricata IDS', state: 'Alerte', tone: 'text-[#C7391E]' },
      { source: 'Sentinel Log', state: 'Analyse', tone: 'text-[#B4AB9D]' },
      { source: 'Defender EDR', state: 'Confiné', tone: 'text-[#40A84A]' },
    ];

    return (
      <div
        className={`relative h-full w-full overflow-hidden bg-[#060302] text-white ${paddingClass} flex flex-col justify-between select-none`}
        aria-hidden="true"
      >
        {/* Subtle sweeping correlation beam */}
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: '200%' }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.04] to-transparent"
        />

        {/* Top Console Strip */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/15 pb-3 text-[11px]">
          <div className="flex items-center gap-2.5">
            <span className="font-display font-bold tracking-tight text-white">bastionSOC</span>
            <span className="text-white/30">/</span>
            <span className="font-mono text-[#B4AB9D]">File de triage SOC L1</span>
          </div>
          <span className="font-mono tabular-nums text-[#C7391E]">2 alertes prioritaires</span>
        </div>

        {/* Main Asymmetric Triage Layout */}
        <div className="relative z-10 my-4 grid grid-cols-12 gap-3 flex-1 items-stretch">
          <div className="col-span-12 sm:col-span-7 rounded-xl bg-white/6 border border-white/12 p-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
                <span className="text-[#C7391E]">INC-2026-084 · CRITIQUE</span>
                <span className="text-[#B4AB9D]">192.168.14.22</span>
              </div>
              <p className="mt-1.5 font-display text-sm sm:text-base font-bold text-white">
                Tentatives d’authentification anormales — Entra ID
              </p>
              <p className="mt-1 text-[11px] text-[#B4AB9D]">
                Corrélation Suricata + Microsoft Sentinel · Compte isolé pour vérification
              </p>
            </div>

            <div className="mt-3 space-y-2">
              <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.1, ease: EASE_SWISS }}
                  className="h-full w-4/5 origin-left rounded-full bg-[#C7391E]"
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-[#40A84A]">Playbook #04 appliqué</span>
                <span className="text-white">Escalade N2 prête →</span>
              </div>
            </div>
          </div>

          <div className="hidden sm:flex col-span-5 rounded-xl bg-white/4 border border-white/10 p-3.5 flex-col justify-between">
            <p className="font-mono text-[10px] text-[#B4AB9D]">FLUX SIEM CORRÉLÉ</p>
            <div className="mt-2 space-y-1.5 font-mono text-[10px] tabular-nums">
              {feedRows.map((row, idx) => {
                const isActive = activeFeedRow === idx;
                return (
                  <motion.div
                    key={row.source}
                    animate={{
                      backgroundColor: isActive
                        ? 'rgba(255, 255, 255, 0.1)'
                        : 'rgba(255, 255, 255, 0.02)',
                      x: isActive ? 3 : 0,
                    }}
                    transition={{ duration: 0.3, ease: EASE_SWISS }}
                    className="flex items-center justify-between rounded-md px-2 py-1.5"
                  >
                    <span className="text-white truncate">{row.source}</span>
                    <span className={row.tone}>{row.state}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="relative z-10 flex items-center justify-between text-[11px] text-[#B4AB9D] border-t border-white/15 pt-2.5">
          <span>React · TypeScript · SIEM</span>
          <span className="font-mono tabular-nums text-white">Rapport d’escalade structuré</span>
        </div>
      </div>
    );
  }

  if (visualKey === 'cyberland') {
    const modules = [
      { code: '01', label: 'TCP/IP & Wireshark', pct: '100%', tone: 'bg-[#40A84A]', targetScale: 1 },
      { code: '02', label: 'Linux CLI & Journaux', pct: '80%', tone: 'bg-[#C7391E]', targetScale: 0.8 },
      { code: '03', label: 'SQL & Défense SIEM', pct: '60%', tone: 'bg-[#060302]', targetScale: 0.6 },
    ];

    return (
      <div
        className={`relative h-full w-full overflow-hidden bg-[#EFECE6] text-[#060302] ${paddingClass} flex flex-col justify-between select-none`}
        aria-hidden="true"
      >
        <div className="flex items-center justify-between border-b border-[#D8D2C7] pb-2.5 text-[11px]">
          <span className="font-display font-bold text-[#060302]">Cyberland</span>
          <span className="font-mono tabular-nums text-[#C7391E]">3 parcours actifs</span>
        </div>

        <div className="my-3.5 space-y-2.5 flex-1 flex flex-col justify-center">
          {modules.map((mod, idx) => (
            <motion.div
              key={mod.code}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: idx * 0.1, ease: EASE_SWISS }}
              className="rounded-lg bg-white border border-[#DDD7CD] px-3 py-2.5"
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-[#060302]">
                  <span className="font-mono text-[#C7391E] mr-1.5">{mod.code}.</span>
                  {mod.label}
                </span>
                <span className="font-mono tabular-nums text-[#464C43]">{mod.pct}</span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-[#EAE6DF] overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: mod.targetScale }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.9,
                    delay: 0.18 + idx * 0.14,
                    ease: EASE_SWISS,
                  }}
                  className={`h-full w-full origin-left rounded-full ${mod.tone}`}
                />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#464C43] border-t border-[#D8D2C7] pt-2">
          <span>Labs interactifs · UX/UI</span>
          <span className="font-mono tabular-nums text-[#060302]">Cybersécurité pratique</span>
        </div>
      </div>
    );
  }

  if (visualKey === 'sentinelboard') {
    const logs = [
      { time: '14:08:21', msg: 'SSH brute-force attempt', state: 'Priorité haute', tone: 'text-[#C7391E] font-medium' },
      { time: '14:06:04', msg: 'DNS query anomaly', state: 'Qualification', tone: 'text-[#B4AB9D]' },
      { time: '13:59:47', msg: 'Entra ID MFA verified', state: 'Validé', tone: 'text-[#40A84A]' },
    ];

    return (
      <div
        className={`relative h-full w-full overflow-hidden bg-[#060302] text-white ${paddingClass} flex flex-col justify-between select-none`}
        aria-hidden="true"
      >
        <div className="flex items-center justify-between border-b border-white/15 pb-2.5 text-[11px]">
          <span className="font-medium text-white">SentinelBoard · Journaux SOC L1</span>
          <span className="font-mono tabular-nums text-[#B4AB9D]">Suricata + Entra ID</span>
        </div>

        <div className="my-3.5 space-y-2 font-mono text-[11px] tabular-nums">
          {logs.map((log, idx) => {
            const isHighlighted = activeFeedRow === idx;
            return (
              <motion.div
                key={log.time}
                animate={{
                  backgroundColor: isHighlighted
                    ? 'rgba(255, 255, 255, 0.11)'
                    : 'rgba(255, 255, 255, 0.04)',
                  x: isHighlighted ? 4 : 0,
                }}
                transition={{ duration: 0.3, ease: EASE_SWISS }}
                className="grid grid-cols-12 gap-2 rounded-lg border border-white/10 px-3 py-2 text-white"
              >
                <span className="col-span-3 text-[#B4AB9D]">{log.time}</span>
                <span className="col-span-5 truncate">{log.msg}</span>
                <span className={`col-span-4 text-right ${log.tone}`}>{log.state}</span>
              </motion.div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#B4AB9D] border-t border-white/15 pt-2">
          <span>Splunk · Chronicle · Sentinel</span>
          <span className="font-mono tabular-nums text-white">3 règles corrélées</span>
        </div>
      </div>
    );
  }

  if (visualKey === 'helpdeskflow') {
    return (
      <div
        className={`relative h-full w-full overflow-hidden bg-[#EFECE6] text-[#060302] ${paddingClass} flex flex-col justify-between select-none`}
        aria-hidden="true"
      >
        <div className="flex items-center justify-between border-b border-[#D8D2C7] pb-2.5 text-[11px]">
          <span className="font-semibold text-[#060302]">HelpDesk Flow · Support N2</span>
          <span className="font-mono tabular-nums text-[#C7391E]">SLA maîtrisé</span>
        </div>

        <div className="my-3.5 grid grid-cols-2 gap-3 flex-1">
          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.2, ease: EASE_SWISS }}
            className="rounded-xl bg-white border border-[#DDD7CD] p-3 flex flex-col justify-between"
          >
            <div>
              <p className="font-mono text-[10px] tabular-nums text-[#464C43]">INC-4821</p>
              <p className="mt-1 text-xs font-semibold text-[#060302]">
                Perte téléphonie VoIP
              </p>
              <p className="mt-1 text-[11px] text-[#464C43]">
                Diagnostic SIP joint · Routeur vérifié
              </p>
            </div>
            <p className="mt-3 text-[11px] font-semibold text-[#C7391E]">Escalade prête →</p>
          </motion.div>
          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.2, ease: EASE_SWISS }}
            className="rounded-xl bg-white border border-[#DDD7CD] p-3 flex flex-col justify-between"
          >
            <div>
              <p className="font-mono text-[10px] tabular-nums text-[#464C43]">INC-4819</p>
              <p className="mt-1 text-xs font-semibold text-[#060302]">
                Profil Outlook / Citrix
              </p>
              <p className="mt-1 text-[11px] text-[#464C43]">
                Procédure #14 appliquée · Résolu
              </p>
            </div>
            <p className="mt-3 text-[11px] font-medium text-[#40A84A]">Résolu & archivé</p>
          </motion.div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#464C43] border-t border-[#D8D2C7] pt-2">
          <span>Angular · C# .NET · REST</span>
          <span className="font-mono tabular-nums">12 procédures liées</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[#57261B] text-white ${paddingClass} flex flex-col justify-between select-none`}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between border-b border-white/15 pb-2.5 text-[11px] text-[#EAE6DF]">
        <span>Planche Projet</span>
        <span className="font-mono">FL · 2026</span>
      </div>
      <div className="my-4 flex-1 flex items-center">
        <div>
          <p className="font-display text-lg font-bold text-white leading-snug">
            {title || 'Nouveau projet'}
          </p>
          <p className="mt-1 text-xs text-[#E3DBD0]">
            Étude de cas intégrée au portfolio.
          </p>
        </div>
      </div>
      <div className="border-t border-white/15 pt-2 text-[11px] text-[#E3DBD0]">
        Fabrice Lago · Système Web & UX/UI
      </div>
    </div>
  );
};
