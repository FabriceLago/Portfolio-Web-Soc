import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeftRight } from 'lucide-react';
import { Language } from '../i18n/translations';
import { EASE_SWISS, SplitHeadline } from './MotionPrimitives';

interface BeforeAfterShowcaseProps {
  lang: Language;
  onBookCall: (subject: string) => void;
}

type ScenarioId = 'soc' | 'sme';

export const BeforeAfterShowcase: React.FC<BeforeAfterShowcaseProps> = ({
  lang,
  onBookCall,
}) => {
  const isEn = lang === 'en';
  const [scenario, setScenario] = useState<ScenarioId>('soc');
  const [position, setPosition] = useState<number>(52);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(92, Math.max(8, Math.round(ratio))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <section
      id="avant-apres"
      className="border-y border-[#DDD7CD] bg-white scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#C7391E]">
              {isEn
                ? 'Interactive Comparison · Before / After'
                : 'Preuve visuelle · Comparateur Avant / Après'}
            </p>
            <SplitHeadline
              key={`ba-h2-${lang}`}
              as="h2"
              text={
                isEn
                  ? 'Drag the slider to see how UX clarity transforms complex tools'
                  : 'Glissez le curseur pour voir la différence d’une vraie refonte UX/UI'
              }
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#060302]"
              style={{ textWrap: 'balance' }}
            />
          </div>

          <div
            role="tablist"
            aria-label={isEn ? 'Choose comparison scenario' : 'Choisir un scénario'}
            className="inline-flex items-center gap-1 rounded-lg bg-[#EAE6DF] p-1 self-start lg:self-auto"
          >
            {(
              [
                {
                  id: 'soc',
                  label: isEn ? '01. Raw Logs → bastionSOC' : '01. Logs bruts → bastionSOC',
                },
                {
                  id: 'sme',
                  label: isEn ? '02. Legacy SME → Redesign' : '02. Site PME → Refonte UX',
                },
              ] as const
            ).map((tab) => {
              const active = scenario === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setScenario(tab.id);
                    setPosition(52);
                  }}
                  className={`relative px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-white' : 'text-[#464C43] hover:text-[#060302]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="beforeAfterScenarioBg"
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
        </div>

        {/* Draggable Split Curtain Frame */}
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative mt-10 h-[360px] sm:h-[420px] w-full rounded-2xl border border-[#DDD7CD] overflow-hidden select-none touch-none cursor-ew-resize"
        >
          {/* RIGHT / UNDER LAYER: "APRÈS" (Redesigned Swiss-Grid Experience) */}
          <div className="absolute inset-0 bg-[#FAF9F7] p-6 sm:p-8 flex flex-col justify-between">
            {scenario === 'soc' ? (
              <div className="h-full rounded-xl bg-[#060302] text-white p-5 sm:p-6 flex flex-col justify-between border border-[#2B2521]">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="font-mono text-xs">
                    <span className="text-[#C7391E]">bastionSOC</span>
                    <span className="text-[#B4AB9D]"> · Triage priorisé N1</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#40A84A]">
                    {isEn ? 'AFTER · Decision in 8s' : 'APRÈS · Décision en 8s'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 my-auto py-3">
                  <div className="sm:col-span-7 space-y-2.5">
                    <div className="rounded-lg border border-[#C7391E]/50 bg-[#1A0E0C] p-3.5">
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-[#C7391E] font-semibold">CRITIQUE · SSH BRUTE FORCE</span>
                        <span className="text-[#B4AB9D]">185.220.101.42</span>
                      </div>
                      <p className="mt-1.5 text-xs sm:text-sm font-medium text-white">
                        srv-app-linux-02 · 47 tentatives échouées en 90s
                      </p>
                      <p className="mt-1 text-[11px] text-[#B4AB9D]">
                        Source : Suricata · Aucun login accepté · Fail2ban recommandé
                      </p>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-white/5 p-3 flex items-center justify-between font-mono text-[11px] text-[#B4AB9D]">
                      <span>ENTRA-ID · Voyage impossible (RO/BE)</span>
                      <span className="text-white">HAUTE</span>
                    </div>
                  </div>
                  <div className="sm:col-span-5 rounded-lg border border-white/10 bg-[#120D0B] p-4 flex flex-col justify-between">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#B4AB9D]">
                        {isEn ? 'Recommended Action' : 'Action guidée N1'}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#F5F3EF]">
                        {isEn
                          ? 'Block external IP at perimeter firewall and attach normalized report for Tier-2 handoff.'
                          : 'Bloquer l’IP périmétrique et joindre la fiche d’escalade normalisée vers le niveau 2.'}
                      </p>
                    </div>
                    <div className="mt-3 rounded bg-[#C7391E] px-3 py-2 text-center font-mono text-[11px] font-medium text-white">
                      {isEn ? 'Escalate to Tier 2 →' : 'Escalader vers N2 →'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[11px] text-[#B4AB9D]">
                  <span>{isEn ? 'Zero noise · Tabular IPs' : 'Bruit filtré · IP alignées'}</span>
                  <span className="text-white">UX/UI + SOC L1</span>
                </div>
              </div>
            ) : (
              <div className="h-full rounded-xl bg-white p-5 sm:p-7 flex flex-col justify-between border border-[#DDD7CD]">
                <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3">
                  <span className="font-display text-sm font-bold text-[#060302]">
                    Atelier Meuse · Liège
                  </span>
                  <span className="font-mono text-[11px] text-[#40A84A]">
                    {isEn ? 'AFTER · Clear & Accessible' : 'APRÈS · Lisible & Orienté conversion'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 my-auto items-center">
                  <div className="sm:col-span-7 space-y-2.5">
                    <p className="font-mono text-[11px] text-[#C7391E]">
                      {isEn ? 'Architecture & Interior · Wallonia' : 'Architecture intérieure · Province de Liège'}
                    </p>
                    <p className="font-display text-xl sm:text-2xl font-bold leading-tight text-[#060302]">
                      {isEn
                        ? 'Spaces designed to last, delivered on schedule.'
                        : 'Des espaces conçus pour durer, livrés dans les délais.'}
                    </p>
                    <p className="text-xs leading-relaxed text-[#464C43]">
                      {isEn
                        ? 'Clear positioning, verified contrast (WCAG AA), fast mobile load and 1-click booking.'
                        : 'Message clair en 3 secondes, contraste WCAG AA vérifié et prise de rendez-vous en 1 clic.'}
                    </p>
                    <div className="pt-1 flex items-center gap-3">
                      <span className="rounded-lg bg-[#C7391E] px-4 py-2 text-xs font-medium text-white">
                        {isEn ? 'Book 15 min call' : 'Planifier un appel 15 min'}
                      </span>
                      <span className="text-xs font-medium text-[#060302] underline underline-offset-4">
                        {isEn ? 'View projects' : 'Voir nos réalisations'}
                      </span>
                    </div>
                  </div>
                  <div className="sm:col-span-5 rounded-xl bg-[#F5F3EF] border border-[#E5E0D8] p-4 space-y-2.5">
                    <p className="font-mono text-[10px] text-[#6B665D]">INDICATEURS CLÉS</p>
                    <p className="font-mono text-lg font-bold text-[#060302]">WCAG AA · 98/100</p>
                    <p className="text-[11px] text-[#464C43]">
                      {isEn
                        ? 'Mobile-first layout · Local SEO · Contact in 2 clicks'
                        : 'Lecture mobile native · SEO local · Contact en 2 clics'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#EFECE6] pt-2.5 text-[11px] text-[#6B665D]">
                  <span>{isEn ? 'Direct conversion focus' : 'Conversion PME directe'}</span>
                  <span className="font-mono text-[#060302]">+32 472 485 563</span>
                </div>
              </div>
            )}
          </div>

          {/* LEFT / CLIPPED OVERLAY LAYER: "AVANT" (Cluttered / Raw Experience) */}
          <div
            className="absolute inset-0 bg-[#E6E2DA] p-6 sm:p-8 flex flex-col justify-between"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          >
            {scenario === 'soc' ? (
              <div className="h-full rounded-xl bg-[#1F2124] text-[#9EA4AB] p-5 sm:p-6 flex flex-col justify-between border border-[#34383D]">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[11px]">
                  <span>raw_syslog_stream.log</span>
                  <span className="text-[#E09F3E]">
                    {isEn ? 'BEFORE · Unfiltered Noise' : 'AVANT · Journaux bruts sans hiérarchie'}
                  </span>
                </div>
                <pre className="my-auto overflow-hidden font-mono text-[10px] sm:text-[11px] leading-relaxed text-[#9EA4AB] whitespace-pre-wrap">
{`Mar 14 14:08:11 fw01 kernel: DROP IN=eth0 SRC=45.33.12.9 DST=10.0.0.5 PROTO=TCP DPT=8080
Mar 14 14:08:12 srv02 cron[112]: (root) CMD (/usr/local/bin/cleanup.sh)
Mar 14 14:08:14 srv02 sshd[4821]: Failed password for invalid user admin from 185.220.101.42
Mar 14 14:08:15 dns01 named[441]: client 10.0.12.44 query: a9f3c2d81e.txt.example.net IN TXT
Mar 14 14:08:16 srv02 sshd[4821]: Failed password for invalid user root from 185.220.101.42
Mar 14 14:08:18 proxy01 squid: TCP_MISS/200 1420 GET http://cdn.updates.local/pkg.json
Mar 14 14:08:19 srv02 sshd[4821]: Failed password for invalid user admin from 185.220.101.42
Mar 14 14:08:21 entra-sync: warning code=50074 user=direction@pme.be src=91.214.124.19
Mar 14 14:08:22 fw01 kernel: ALLOW IN=eth1 SRC=10.0.20.89 DST=10.0.30.14 PROTO=TCP DPT=5060`}
                </pre>
                <div className="border-t border-white/10 pt-2.5 font-mono text-[11px] text-[#7F868F]">
                  {isEn
                    ? 'High cognitive load · Critical threats buried in routine noise'
                    : 'Surcharge cognitive · Menace critique noyée dans le bruit système'}
                </div>
              </div>
            ) : (
              <div className="h-full rounded-xl bg-[#D9D5CD] text-[#4F4D49] p-5 sm:p-7 flex flex-col justify-between border border-[#BDB7AC]">
                <div className="flex items-center justify-between border-b border-[#BDB7AC] pb-3 text-[11px]">
                  <span className="font-serif italic">Bienvenue sur notre site officiel !!!</span>
                  <span className="font-mono text-[#57261B]">
                    {isEn ? 'BEFORE · Cluttered Legacy Site' : 'AVANT · Site ancien & confus'}
                  </span>
                </div>

                <div className="my-auto space-y-3 text-xs">
                  <div className="flex flex-wrap gap-2 text-[10px] underline">
                    <span>Accueil</span>
                    <span>Historique 1998</span>
                    <span>Catalogue PDF (14 Mo)</span>
                    <span>Liens partenaires</span>
                    <span>Plan d’accès</span>
                    <span>Mentions</span>
                  </div>
                  <p className="text-sm font-bold text-[#3B3935]">
                    Entreprise générale depuis 25 ans — Services divers pour particuliers &amp; professionnels
                  </p>
                  <p className="leading-snug text-[11px] text-[#5E5B55]">
                    Lorem ipsum : notre société propose de nombreuses prestations sur demande. Veuillez consulter notre brochure PDF ou envoyer un fax/courrier pour connaître nos disponibilités. Site optimisé pour écran 1024×768 uniquement.
                  </p>
                  <div className="flex gap-2 pt-1">
                    <span className="border border-[#8E887E] bg-[#C8C3B9] px-2.5 py-1 text-[10px]">
                      Cliquez ici
                    </span>
                    <span className="border border-[#8E887E] bg-[#C8C3B9] px-2.5 py-1 text-[10px]">
                      En savoir +
                    </span>
                  </div>
                </div>

                <div className="border-t border-[#BDB7AC] pt-2.5 text-[11px] text-[#5E5B55]">
                  {isEn
                    ? 'Buried contact · Poor contrast · Visitors leave within 5 seconds'
                    : 'Contact introuvable · Contraste faible · Le visiteur repart en 5 secondes'}
                </div>
              </div>
            )}
          </div>

          {/* Vertical Divider Line & Tactile Handle */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 z-20 w-[2px] bg-[#C7391E]"
            style={{ left: `${position}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-[#C7391E] text-white shadow-lg ring-4 ring-white/90">
              <ArrowLeftRight className="h-4 w-4" />
            </div>
          </div>

          {/* Accessible Keyboard Range Control */}
          <input
            type="range"
            min={8}
            max={92}
            value={position}
            aria-label={isEn ? 'Before and after comparison slider' : 'Curseur de comparaison avant et après'}
            onChange={(e) => setPosition(Number(e.target.value))}
            className="sr-only"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: EASE_SWISS }}
          className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#464C43]"
        >
          <p>
            {isEn
              ? 'Tip: drag horizontally on desktop or touch screens to inspect every detail.'
              : 'Astuce : faites glisser le curseur central (souris ou doigt) pour comparer avant et après.'}
          </p>
          <button
            type="button"
            onClick={() =>
              onBookCall(
                isEn
                  ? 'UX/UI Redesign discussion (Before/After)'
                  : 'Refonte UX/UI — Discussion suite au comparateur Avant/Après'
              )
            }
            className="font-semibold text-[#C7391E] hover:text-[#57261B] underline underline-offset-4 transition-colors"
          >
            {isEn
              ? 'Want this level of clarity for your product? Book 15 min →'
              : 'Envie de ce niveau de clarté pour votre outil ou site ? Appel 15 min →'}
          </button>
        </motion.div>
      </div>
    </section>
  );
};
