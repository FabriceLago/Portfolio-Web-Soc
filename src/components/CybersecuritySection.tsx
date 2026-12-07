import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Shield, Terminal } from 'lucide-react';
import { CYBER_ARSENAL, CYBER_LAB_SCENARIOS } from '../data/portfolioData';
import { EASE_SWISS, SplitHeadline } from './MotionPrimitives';

export const CybersecuritySection: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(CYBER_LAB_SCENARIOS[0].id);
  const [copiedQuery, setCopiedQuery] = useState(false);

  const activeScenario =
    CYBER_LAB_SCENARIOS.find((item) => item.id === selectedId) || CYBER_LAB_SCENARIOS[0];

  const handleCopyQuery = async () => {
    try {
      await navigator.clipboard.writeText(activeScenario.queryCode);
      setCopiedQuery(true);
      setTimeout(() => setCopiedQuery(false), 1800);
    } catch {
      setCopiedQuery(false);
    }
  };

  return (
    <section
      id="cybersecurite"
      className="bg-[#060302] text-white border-y border-[#2A2320] scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24 space-y-14">
        {/* Chapter Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, ease: EASE_SWISS }}
              className="font-mono text-xs text-[#C7391E]"
            >
              03. Cybersécurité & analyse SOC niveau 1
            </motion.p>
            <SplitHeadline
              as="h2"
              text="Détection, qualification d’alertes et sécurité dès la conception"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.5, ease: EASE_SWISS }}
            className="lg:col-span-5 text-sm leading-relaxed text-[#B4AB9D]"
          >
            Titulaire du <strong className="font-semibold text-white">Certificat Google en cybersécurité (2026)</strong> et engagé dans le parcours <strong className="font-semibold text-white">Microsoft Cybersecurity Analyst</strong>, j’applique une méthodologie SOC L1 concrète appuyée sur 19 ans de réseaux et de gestion d’incidents.
          </motion.div>
        </div>

        {/* Interactive SOC L1 Lab Playbook Workbench */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: EASE_SWISS }}
          className="rounded-2xl border border-white/12 bg-[#0E0B0A] overflow-hidden"
        >
          {/* Workbench Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4 bg-[#14100E]">
            <div className="flex items-center gap-2.5 text-xs">
              <Shield className="h-4 w-4 text-[#C7391E]" />
              <span className="font-display font-bold text-white">
                Cahier pratique SOC L1 — Qualification d’incidents
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#B4AB9D]">
              Sélectionnez un scénario pour inspecter les journaux et la requête
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Scenario Selector Rail */}
            <div
              role="tablist"
              aria-label="Scénarios pratiques de cybersécurité SOC L1"
              className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/10 divide-y divide-white/10"
            >
              {CYBER_LAB_SCENARIOS.map((scenario) => {
                const isSelected = scenario.id === activeScenario.id;
                const severityColor =
                  scenario.severity === 'Critique'
                    ? 'text-[#C7391E]'
                    : scenario.severity === 'Haute'
                    ? 'text-[#E3A05B]'
                    : 'text-[#B4AB9D]';

                return (
                  <button
                    key={scenario.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setSelectedId(scenario.id);
                      setCopiedQuery(false);
                    }}
                    className={`relative w-full text-left px-6 py-5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C7391E] ${
                      isSelected ? 'bg-white/[0.07]' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                      <span className={isSelected ? 'text-[#C7391E]' : 'text-[#8C8479]'}>
                        {scenario.code} · {scenario.tool}
                      </span>
                      <span className={severityColor}>{scenario.severity}</span>
                    </div>
                    <p
                      className={`mt-1.5 font-display text-sm sm:text-base font-bold leading-snug ${
                        isSelected ? 'text-white' : 'text-[#D8D2C7]'
                      }`}
                    >
                      {scenario.title}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right Interactive Inspection Panel */}
            <div className="lg:col-span-8 p-6 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeScenario.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: EASE_SWISS }}
                  className="space-y-6"
                >
                  {/* Scenario Metadata Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-white/10 pb-5 text-xs">
                    <div>
                      <p className="text-[#8C8479]">Source IP</p>
                      <p className="mt-1 font-mono tabular-nums text-white">
                        {activeScenario.sourceIp}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#8C8479]">Actif ciblé</p>
                      <p className="mt-1 font-mono text-white">
                        {activeScenario.targetAsset}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#8C8479]">Priorité SOC</p>
                      <p
                        className={`mt-1 font-medium ${
                          activeScenario.severity === 'Critique'
                            ? 'text-[#C7391E]'
                            : activeScenario.severity === 'Haute'
                            ? 'text-[#E3A05B]'
                            : 'text-[#B4AB9D]'
                        }`}
                      >
                        {activeScenario.severity}
                      </p>
                    </div>
                  </div>

                  {/* Raw Log Excerpt */}
                  <div>
                    <p className="font-mono text-[11px] text-[#B4AB9D]">
                      Événement capturé (journal brut)
                    </p>
                    <div className="mt-2 rounded-xl border border-white/10 bg-[#060302] p-4 font-mono text-xs leading-relaxed text-[#E8E2D9] overflow-x-auto">
                      {activeScenario.rawLog}
                    </div>
                  </div>

                  {/* Investigation Query Block with Copy */}
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#B4AB9D]">
                        <Terminal className="h-3.5 w-3.5 text-[#C7391E]" />
                        <span>{activeScenario.queryLabel}</span>
                      </p>
                      <button
                        type="button"
                        onClick={handleCopyQuery}
                        className="inline-flex items-center gap-1.5 text-xs text-[#D8D2C7] hover:text-white transition-colors whitespace-nowrap shrink-0"
                      >
                        {copiedQuery ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#40A84A]" />
                            <span>Copié</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copier la requête</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="mt-2 rounded-xl border border-white/10 bg-[#14100E] p-4 font-mono text-xs leading-relaxed text-white overflow-x-auto m-0">
                      <code>{activeScenario.queryCode}</code>
                    </pre>
                  </div>

                  {/* Triage Procedure & Decision */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2 border-t border-white/10">
                    <div className="md:col-span-8">
                      <p className="text-xs font-medium text-[#B4AB9D]">
                        Procédure de qualification SOC L1
                      </p>
                      <ol className="mt-2.5 space-y-2 text-xs sm:text-sm leading-relaxed text-[#D8D2C7] list-decimal pl-5">
                        {activeScenario.triageSteps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                    <div className="md:col-span-4 flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="font-mono text-[11px] text-[#40A84A]">Décision & action</p>
                      <p className="mt-2 text-sm font-medium leading-snug text-white">
                        {activeScenario.decision}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* 3-Column Cybersecurity Technical Arsenal */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CYBER_ARSENAL.map((group, idx) => (
            <motion.div
              key={group.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.48, delay: idx * 0.08, ease: EASE_SWISS }}
              whileHover={{ y: -4 }}
              className="rounded-2xl border border-white/12 bg-[#0E0B0A] p-6 flex flex-col justify-between"
            >
              <div>
                <p className="font-mono text-xs text-[#C7391E]">{group.number}.</p>
                <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-white">
                  {group.title}
                </h3>
                <p className="mt-1 text-xs text-[#B4AB9D]">{group.subtitle}</p>
              </div>

              <ul className="mt-5 pt-4 border-t border-white/10 space-y-2.5 text-sm text-[#D8D2C7]">
                {group.tools.map((tool) => (
                  <li key={tool} className="leading-snug">
                    {tool}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
