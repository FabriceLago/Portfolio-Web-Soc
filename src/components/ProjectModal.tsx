import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, ArrowUpRight, Copy, Check, Link2, Play, CheckSquare, Square } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';
import { ProjectArtwork } from './ProjectArtwork';
import { isValidOptionalExternalUrl, sanitizeExternalUrl } from '../utils/urlSecurity';

export interface ProjectLinkOverride {
  liveUrl?: string;
  repoUrl?: string;
}

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSaveLinks?: (projectId: string, links: ProjectLinkOverride) => void | Promise<void>;
}

type ModalTab = 'overview' | 'demo' | 'code';
const EASE_SWISS = [0.16, 1, 0.3, 1] as const;

interface DemoAlert {
  id: string;
  source: 'Suricata' | 'Sentinel' | 'Entra ID';
  severity: 'Critique' | 'Haute' | 'Modérée';
  ip: string;
  summary: string;
  verdict: 'À qualifier' | 'Escalade N2' | 'Faux positif';
}

const INITIAL_DEMO_ALERTS: DemoAlert[] = [
  {
    id: 'ALT-401',
    source: 'Suricata',
    severity: 'Critique',
    ip: '185.220.101.42',
    summary: '47 tentatives SSH échouées sur srv-app-linux-02',
    verdict: 'À qualifier',
  },
  {
    id: 'ALT-402',
    source: 'Entra ID',
    severity: 'Haute',
    ip: '91.214.124.19',
    summary: 'Connexion suspecte hors Belgique + échec MFA',
    verdict: 'À qualifier',
  },
  {
    id: 'ALT-403',
    source: 'Sentinel',
    severity: 'Modérée',
    ip: '10.0.20.89',
    summary: 'Balayage interne ports SIP 5060–5061 (VLAN VoIP)',
    verdict: 'À qualifier',
  },
];

const INITIAL_CYBERLAND_STEPS = [
  { id: 'c1', domain: 'Réseau', label: 'Filtrer les requêtes DNS TXT suspectes dans Wireshark', done: true },
  { id: 'c2', domain: 'Linux CLI', label: 'Analyser /var/log/auth.log avec grep et awk', done: true },
  { id: 'c3', domain: 'SIEM', label: 'Écrire une requête KQL sur SigninLogs dans Sentinel', done: false },
  { id: 'c4', domain: 'SQL', label: 'Croiser une IP interne dans la table network_assets', done: false },
];

const INITIAL_FIELD_CHECKS = [
  { id: 'f1', label: 'Test signal optique / synchronisation VDSL validé', done: true },
  { id: 'f2', label: 'Configuration routeur, Wi-Fi & téléphonie VoIP testée', done: true },
  { id: 'f3', label: 'Étiquetage baie de brassage Cat. 6 mis à jour', done: false },
  { id: 'f4', label: 'Validation client sur site & rapport transmis', done: false },
];

const PATCH_PORTS = [
  { port: 1, outlet: 'BUR-01', vlan: 'DATA', spec: 'Cat. 6', status: 'Actif' },
  { port: 2, outlet: 'BUR-02', vlan: 'VOIP', spec: 'Cat. 6', status: 'Actif' },
  { port: 3, outlet: 'ACC-01', vlan: 'DATA', spec: 'Cat. 6', status: 'Actif' },
  { port: 4, outlet: 'SW-CORE', vlan: 'UPLINK', spec: 'Fibre OM3', status: 'Actif' },
  { port: 5, outlet: 'SAL-02', vlan: 'LIBRE', spec: 'Cat. 6', status: 'Disponible' },
  { port: 6, outlet: 'COM-01', vlan: 'VOIP', spec: 'Cat. 6', status: 'Actif' },
] as const;

const InteractiveProjectDemo: React.FC<{ project: ProjectItem }> = ({ project }) => {
  const [alerts, setAlerts] = useState<DemoAlert[]>(INITIAL_DEMO_ALERTS);
  const [severityFilter, setSeverityFilter] = useState<'Toutes' | 'Critique' | 'Haute' | 'Modérée'>('Toutes');
  const [cyberSteps, setCyberSteps] = useState(INITIAL_CYBERLAND_STEPS);
  const [fieldChecks, setFieldChecks] = useState(INITIAL_FIELD_CHECKS);
  const [selectedPort, setSelectedPort] = useState<number>(4);

  if (project.visualKey === 'bastionsoc' || project.visualKey === 'sentinelboard') {
    const visible =
      severityFilter === 'Toutes'
        ? alerts
        : alerts.filter((a) => a.severity === severityFilter);
    const escalatedCount = alerts.filter((a) => a.verdict === 'Escalade N2').length;

    const updateVerdict = (id: string, verdict: DemoAlert['verdict']) => {
      setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, verdict } : a)));
    };

    return (
      <div className="rounded-xl bg-[#060302] border border-[#2B2521] p-5 text-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <p className="font-mono text-[11px] text-[#C7391E]">Démo interactive · Triage SOC L1</p>
            <p className="text-xs text-[#D8D2C7] mt-0.5">
              Filtrez et qualifiez une alerte comme en conditions réelles.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono">
            {(['Toutes', 'Critique', 'Haute', 'Modérée'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSeverityFilter(lvl)}
                className={`px-2.5 py-1 rounded border transition-colors ${
                  severityFilter === lvl
                    ? 'bg-[#C7391E] border-[#C7391E] text-white'
                    : 'border-white/15 text-[#B4AB9D] hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {visible.map((alert) => (
            <div
              key={alert.id}
              className="rounded-lg border border-white/10 bg-[#120D0B] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#B4AB9D]">
                  <span className="text-white font-medium">{alert.id}</span>
                  <span>·</span>
                  <span className={alert.severity === 'Critique' ? 'text-[#C7391E]' : 'text-[#D8D2C7]'}>
                    {alert.severity}
                  </span>
                  <span>·</span>
                  <span>{alert.source}</span>
                  <span>·</span>
                  <span>{alert.ip}</span>
                </div>
                <p className="mt-1 text-xs text-[#F5F3EF]">{alert.summary}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => updateVerdict(alert.id, 'Escalade N2')}
                  className={`px-2.5 py-1.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                    alert.verdict === 'Escalade N2'
                      ? 'bg-[#C7391E] text-white'
                      : 'border border-white/15 text-[#D8D2C7] hover:border-white/40'
                  }`}
                >
                  Escalade N2
                </button>
                <button
                  type="button"
                  onClick={() => updateVerdict(alert.id, 'Faux positif')}
                  className={`px-2.5 py-1.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                    alert.verdict === 'Faux positif'
                      ? 'bg-[#40A84A] text-white'
                      : 'border border-white/15 text-[#D8D2C7] hover:border-white/40'
                  }`}
                >
                  Faux positif
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px] text-[#B4AB9D]">
          <span>Escalades N2 prêtes : {escalatedCount} / {alerts.length}</span>
          <span className="text-[#40A84A]">Journal prêt pour export rapport</span>
        </div>
      </div>
    );
  }

  if (project.visualKey === 'cyberland') {
    const doneCount = cyberSteps.filter((s) => s.done).length;
    const pct = Math.round((doneCount / cyberSteps.length) * 100);

    return (
      <div className="rounded-xl bg-[#FAF9F7] border border-[#DDD7CD] p-5 space-y-4">
        <div className="flex items-center justify-between gap-4 border-b border-[#E5E0D8] pb-3">
          <div>
            <p className="font-mono text-[11px] text-[#C7391E]">Démo interactive · Suivi de lab Cyberland</p>
            <p className="text-xs text-[#464C43] mt-0.5">
              Cochez les étapes pratiques pour tester le calcul de progression.
            </p>
          </div>
          <span className="font-mono text-lg font-bold tabular-nums text-[#060302]">{pct}%</span>
        </div>

        <div className="h-2 w-full rounded-full bg-[#E5E0D8] overflow-hidden">
          <motion.div
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.3, ease: EASE_SWISS }}
            className="h-full bg-[#C7391E]"
          />
        </div>

        <div className="space-y-2">
          {cyberSteps.map((step) => (
            <button
              key={step.id}
              type="button"
              onClick={() =>
                setCyberSteps((prev) =>
                  prev.map((s) => (s.id === step.id ? { ...s, done: !s.done } : s))
                )
              }
              className="w-full flex items-center justify-between gap-3 rounded-lg border border-[#E5E0D8] bg-white px-3.5 py-2.5 text-left hover:border-[#B4AB9D] transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {step.done ? (
                  <CheckSquare className="h-4 w-4 text-[#40A84A] shrink-0" />
                ) : (
                  <Square className="h-4 w-4 text-[#8A8276] shrink-0" />
                )}
                <span
                  className={`text-xs ${
                    step.done ? 'line-through text-[#6B665D]' : 'text-[#060302] font-medium'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#464C43] shrink-0">{step.domain}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (project.visualKey === 'fieldpulse' || project.visualKey === 'helpdeskflow') {
    const completed = fieldChecks.filter((c) => c.done).length;
    return (
      <div className="rounded-xl bg-[#FAF9F7] border border-[#DDD7CD] p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-3">
          <div>
            <p className="font-mono text-[11px] text-[#C7391E]">Démo interactive · Contrôle intervention</p>
            <p className="text-xs text-[#464C43] mt-0.5">
              Validez les points de contrôle pour générer le résumé client en direct.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#060302]">
            {completed}/{fieldChecks.length} validés
          </span>
        </div>

        <div className="space-y-2">
          {fieldChecks.map((check) => (
            <button
              key={check.id}
              type="button"
              onClick={() =>
                setFieldChecks((prev) =>
                  prev.map((c) => (c.id === check.id ? { ...c, done: !c.done } : c))
                )
              }
              className="w-full flex items-center gap-2.5 rounded-lg border border-[#E5E0D8] bg-white px-3.5 py-2.5 text-left hover:border-[#B4AB9D] transition-colors"
            >
              {check.done ? (
                <CheckSquare className="h-4 w-4 text-[#40A84A] shrink-0" />
              ) : (
                <Square className="h-4 w-4 text-[#8A8276] shrink-0" />
              )}
              <span className="text-xs text-[#060302]">{check.label}</span>
            </button>
          ))}
        </div>

        <div className="rounded-lg bg-[#060302] px-4 py-3 font-mono text-xs text-[#F5F3EF]">
          INT-2026-084 · Fibre/VoIP — {completed}/{fieldChecks.length} contrôles validés ·{' '}
          {completed === fieldChecks.length ? 'Prêt pour clôture client' : 'En cours sur site'}
        </div>
      </div>
    );
  }

  const activePort = PATCH_PORTS.find((p) => p.port === selectedPort) ?? PATCH_PORTS[0];

  return (
    <div className="rounded-xl bg-[#FAF9F7] border border-[#DDD7CD] p-5 space-y-4">
      <div className="border-b border-[#E5E0D8] pb-3">
        <p className="font-mono text-[11px] text-[#C7391E]">
          Démo interactive · Inspecteur de ports & structure
        </p>
        <p className="text-xs text-[#464C43] mt-0.5">
          Sélectionnez un port du bandeau pour inspecter son VLAN et son câblage.
        </p>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {PATCH_PORTS.map((item) => {
          const isSelected = item.port === selectedPort;
          return (
            <button
              key={item.port}
              type="button"
              onClick={() => setSelectedPort(item.port)}
              className={`rounded-lg border p-2.5 text-center transition-colors ${
                isSelected
                  ? 'bg-[#060302] border-[#060302] text-white'
                  : 'bg-white border-[#DDD7CD] text-[#060302] hover:border-[#C7391E]'
              }`}
            >
              <p className="font-mono text-[10px] opacity-70">PORT 0{item.port}</p>
              <p className="mt-0.5 font-mono text-xs font-semibold">{item.vlan}</p>
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-[#E5E0D8] bg-white p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono text-[#060302]">
          Prise {activePort.outlet} · VLAN {activePort.vlan} · {activePort.spec}
        </span>
        <span className="font-medium text-[#40A84A]">{activePort.status}</span>
      </div>
    </div>
  );
};

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onSaveLinks,
}) => {
  const [activeTab, setActiveTab] = useState<ModalTab>('overview');
  const [copiedCode, setCopiedCode] = useState(false);
  const [editingLinks, setEditingLinks] = useState(false);
  const [liveUrlDraft, setLiveUrlDraft] = useState('');
  const [repoUrlDraft, setRepoUrlDraft] = useState('');
  const [linkError, setLinkError] = useState('');

  useEffect(() => {
    setActiveTab('overview');
    setCopiedCode(false);
    setEditingLinks(false);
    setLinkError('');
    setLiveUrlDraft(project?.liveUrl ?? '');
    setRepoUrlDraft(project?.repoUrl ?? '');
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  const handleCopyCode = async () => {
    if (!project) return;
    try {
      await navigator.clipboard.writeText(project.codeSnippet);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleSaveLinksSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !onSaveLinks) return;
    if (!isValidOptionalExternalUrl(liveUrlDraft) || !isValidOptionalExternalUrl(repoUrlDraft)) {
      setLinkError('Les URLs doivent commencer par https:// ou http://.');
      return;
    }
    setLinkError('');
    await onSaveLinks(project.id, {
      liveUrl: sanitizeExternalUrl(liveUrlDraft),
      repoUrl: sanitizeExternalUrl(repoUrlDraft),
    });
    setEditingLinks(false);
  };

  const safeLiveUrl = sanitizeExternalUrl(project?.liveUrl);
  const safeRepoUrl = sanitizeExternalUrl(project?.repoUrl);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060302]/75 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={onClose}
        >
          <motion.div
            key="project-modal-panel"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: EASE_SWISS }}
            className="relative w-full max-w-4xl rounded-2xl bg-white border border-[#DDD7CD] overflow-hidden my-auto max-h-[90vh] flex flex-col text-[#060302]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D8] px-6 py-5 bg-[#FAF9F7] shrink-0">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#464C43]">
                  <span className="font-medium text-[#C7391E]">{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{project.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.role}</span>
                </div>
                <h2
                  id="project-modal-title"
                  className="mt-1.5 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#060302]"
                >
                  {project.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer l’étude de cas"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DDD7CD] bg-white text-[#464C43] hover:bg-[#060302] hover:text-white transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto px-6 py-6 space-y-6">
              {/* Interactive View Switcher + Project Links */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE6] p-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('overview')}
                    className={`relative px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === 'overview'
                        ? 'text-white'
                        : 'text-[#464C43] hover:text-[#060302]'
                    }`}
                  >
                    {activeTab === 'overview' && (
                      <motion.span
                        layoutId="modalTabBg"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-[#060302]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">Aperçu visuel</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('demo')}
                    className={`relative px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === 'demo'
                        ? 'text-white'
                        : 'text-[#464C43] hover:text-[#060302]'
                    }`}
                  >
                    {activeTab === 'demo' && (
                      <motion.span
                        layoutId="modalTabBg"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-[#C7391E]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <Play className="h-3 w-3" />
                      <span>Démo interactive</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('code')}
                    className={`relative px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === 'code'
                        ? 'text-white'
                        : 'text-[#464C43] hover:text-[#060302]'
                    }`}
                  >
                    {activeTab === 'code' && (
                      <motion.span
                        layoutId="modalTabBg"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-[#060302]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">
                      Extrait ({project.codeLanguage})
                    </span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                  {safeLiveUrl && (
                    <a
                      href={safeLiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#C7391E] hover:text-[#57261B] underline underline-offset-4 whitespace-nowrap shrink-0"
                    >
                      Ouvrir la démo
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {safeRepoUrl && (
                    <a
                      href={safeRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#060302] hover:text-[#C7391E] underline underline-offset-4 whitespace-nowrap shrink-0"
                    >
                      GitHub
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {onSaveLinks && (
                    <button
                      type="button"
                      onClick={() => setEditingLinks((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-[#464C43] hover:text-[#060302] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      <span>
                        {safeLiveUrl || safeRepoUrl
                          ? 'Modifier les liens'
                          : 'Lier GitHub / Démo'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Inline Editable Links Drawer for Authenticated Admin */}
              <AnimatePresence>
                {editingLinks && (
                  <motion.form
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    onSubmit={handleSaveLinksSubmit}
                    className="rounded-xl border border-[#DDD7CD] bg-[#FAF9F7] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                  >
                    {linkError && (
                      <p className="sm:col-span-12 text-xs font-medium text-[#C7391E]">{linkError}</p>
                    )}
                    <div className="sm:col-span-5">
                      <label className="block text-[11px] font-medium text-[#464C43]">
                        URL de démo en ligne (Vercel, Netlify…)
                      </label>
                      <input
                        type="url"
                        value={liveUrlDraft}
                        onChange={(e) => setLiveUrlDraft(e.target.value)}
                        placeholder="https://mon-projet.vercel.app"
                        className="mt-1 w-full rounded-lg border border-[#D8D2C7] bg-white px-3 py-2 text-xs text-[#060302] focus:border-[#C7391E] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label className="block text-[11px] font-medium text-[#464C43]">
                        URL du dépôt GitHub
                      </label>
                      <input
                        type="url"
                        value={repoUrlDraft}
                        onChange={(e) => setRepoUrlDraft(e.target.value)}
                        placeholder="https://github.com/..."
                        className="mt-1 w-full rounded-lg border border-[#D8D2C7] bg-white px-3 py-2 text-xs text-[#060302] focus:border-[#C7391E] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2 flex gap-2">
                      <button
                        type="submit"
                        className="w-full rounded-lg bg-[#060302] px-3 py-2 text-xs font-medium text-white hover:bg-[#C7391E] transition-colors"
                      >
                        Enregistrer
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Media, Interactive Demo or Code Stage */}
              <AnimatePresence mode="wait">
                {activeTab === 'overview' && (
                  <motion.div
                    key="modal-overview"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE_SWISS }}
                    className="h-64 sm:h-80 rounded-xl overflow-hidden border border-[#DDD7CD]"
                  >
                    <ProjectArtwork
                      visualKey={project.visualKey}
                      title={project.title}
                      imageUrl={project.imageUrl}
                      imageAlt={project.imageAlt}
                    />
                  </motion.div>
                )}

                {activeTab === 'demo' && (
                  <motion.div
                    key="modal-demo"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE_SWISS }}
                  >
                    <InteractiveProjectDemo project={project} />
                  </motion.div>
                )}

                {activeTab === 'code' && (
                  <motion.div
                    key="modal-code"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE_SWISS }}
                    className="rounded-xl bg-[#060302] border border-[#2B2521] overflow-hidden"
                  >
                    <div className="flex items-center justify-between border-b border-white/15 px-4 py-2.5 text-xs text-[#B4AB9D]">
                      <span className="font-mono">{project.codeLanguage}</span>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="inline-flex items-center gap-1.5 text-white hover:text-[#B4AB9D] transition-colors whitespace-nowrap shrink-0"
                      >
                        {copiedCode ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#40A84A]" />
                            <span>Copié</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copier l’extrait</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-5 font-mono text-xs sm:text-[13px] leading-relaxed text-[#F5F3EF] overflow-x-auto m-0">
                      <code>{project.codeSnippet}</code>
                    </pre>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Context & Architecture Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <h3 className="font-display text-base font-bold text-[#060302]">
                    Contexte & enjeu
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#464C43]">
                    {project.challenge}
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#060302]">
                    Solution mise en œuvre
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#464C43]">
                    {project.solution}
                  </p>
                </div>
              </div>

              {/* Deliverables & Tech Stack */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 border-t border-[#E5E0D8] pt-6">
                <div className="md:col-span-7">
                  <h3 className="font-display text-base font-bold text-[#060302]">
                    Points clés & livrables
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#464C43] list-disc pl-5">
                    {project.outcomes.map((item, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-5">
                  <h3 className="font-display text-base font-bold text-[#060302]">
                    Technologies & disciplines
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#464C43]">
                    {project.stack.join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
