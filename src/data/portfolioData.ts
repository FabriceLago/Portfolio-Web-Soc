export type ProjectCategory = 'Tous' | 'Cybersécurité' | 'Full-Stack' | 'UX/UI';

export type ProjectVisualKey =
  | 'bastionsoc'
  | 'cyberland'
  | 'fieldpulse'
  | 'sentinelboard'
  | 'helpdeskflow'
  | 'ateliermeuse'
  | 'netdoc'
  | 'custom';

export interface ProjectItem {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'Tous'>;
  year: string;
  role: string;
  featured?: boolean;
  summary: string;
  challenge: string;
  solution: string;
  outcomes: string[];
  stack: string[];
  visualKey: ProjectVisualKey;
  imageUrl?: string;
  imageAlt?: string;
  codeSnippet: string;
  codeLanguage: string;
  repoUrl?: string;
  liveUrl?: string;
}

export const HERO_STUDIO_IMAGE = '/src/assets/images/brand_atelier_monograph_1796602217365.jpg';

export interface BrandSwatch {
  name: string;
  role: string;
  hex: string;
  cmyk: string;
  lightText: boolean;
}

export const BRAND_PALETTE: BrandSwatch[] = [
  {
    name: 'Encre Profonde',
    role: 'Dominante typographique & couvertures',
    hex: '#060302',
    cmyk: '0 / 50 / 67 / 98',
    lightText: true,
  },
  {
    name: 'Vermillon Atelier',
    role: 'Accent d’action & repères éditoriaux',
    hex: '#C7391E',
    cmyk: '0 / 71 / 85 / 22',
    lightText: true,
  },
  {
    name: 'Terre d’Ombre',
    role: 'Profondeur chromatique & contraste chaud',
    hex: '#57261B',
    cmyk: '0 / 56 / 69 / 66',
    lightText: true,
  },
  {
    name: 'Ardoise Mousse',
    role: 'Textes secondaires & structures',
    hex: '#464C43',
    cmyk: '8 / 0 / 12 / 70',
    lightText: true,
  },
  {
    name: 'Pierre Grège',
    role: 'Surfaces éditoriales & filets de grille',
    hex: '#B4AB9D',
    cmyk: '0 / 5 / 13 / 29',
    lightText: false,
  },
  {
    name: 'Vert Signal',
    role: 'Validation & repère système',
    hex: '#40A84A',
    cmyk: '62 / 0 / 56 / 34',
    lightText: true,
  },
];

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location: string;
  highlights: string[];
}

export interface EducationItem {
  period: string;
  title: string;
  institution: string;
  category: 'Formation' | 'Certification';
}

export interface SkillGroup {
  number: string;
  title: string;
  description: string;
  items: string[];
}

export const CV_FILE_PATH = '/assets/aistudio/CV_Fabrice_Lago___Rcarr__32944919.pdf';

export const PROFILE = {
  fullName: 'Fabrice Lago',
  headlineRole: 'Développeur Web · Designer UX/UI · Cybersécurité SOC L1',
  location: 'Flémalle-Grande, Liège — Belgique',
  address: 'Rue Harkay 45, 4400 Flémalle-Grande, Belgique',
  phone: '+32 472 485 563',
  email: 'fabricelago153@icloud.com',
  mobility: 'Nationalité belge (UE) · Permis B, véhicule personnel · Disponibilité à convenir',
  languages: 'Français (langue maternelle) · Anglais (A2, en progression)',
  heroHeadline: 'Des applications web claires, sécurisées et conçues avec la rigueur du terrain.',
  heroIntro:
    'Après 19 ans en exploitation IT, support niveau 2 et infrastructures télécom, j’unis développement web (.NET, Angular, React, TypeScript), design UX/UI (IFAPME Liège) et cybersécurité SOC niveau 1 (Certificat Google 2026 & parcours Microsoft) pour concevoir des systèmes fiables.',
};

export const PROOF_METRICS = [
  {
    value: '19 ans',
    label: 'Expérience en IT, systèmes et infrastructures réseau',
  },
  {
    value: '7 ans',
    label: 'Gestion et escalade d’incidents en support niveau 2',
  },
  {
    value: '6+ / jour',
    label: 'Interventions fibre, VDSL et VoIP diagnostiquées sur site',
  },
  {
    value: '2026',
    label: 'Certificats Google en cybersécurité et en intelligence artificielle',
  },
];

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: 'bastionsoc',
    title: 'bastionSOC — Console d’analyse & réponse aux incidents SOC',
    category: 'Cybersécurité',
    year: '2026',
    role: 'Conception UX/UI & Développement Web',
    featured: true,
    summary:
      'Plateforme web de supervision et de triage d’alertes sécurité niveau 1 : corrélation d’événements SIEM, qualification rapide des menaces réseau et génération structurée de rapports d’escalade.',
    challenge:
      'En environnement SOC niveau 1, les analystes doivent croiser des journaux hétérogènes (pare-feu, IDS Suricata, identités Entra ID) sans perdre de vue la priorité opérationnelle ni la traçabilité.',
    solution:
      'Interface web modulaire en React et TypeScript inspirée des workflows Splunk, Google Chronicle et Microsoft Sentinel, intégrant filtrage multi-critères, vue chronologique tabulaire et gabarits de clôture ou d’escalade.',
    outcomes: [
      'Qualification structurée des alertes par sévérité, source et actif impacté',
      'Lecture tabulaire claire des journaux réseau et indicateurs de compromission',
      'Export d’un compte rendu d’incident normalisé pour escalade vers le niveau 2',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'SIEM / SOC L1', 'Suricata'],
    visualKey: 'bastionsoc',
    codeLanguage: 'TypeScript',
    codeSnippet: `export interface SocAlert {
  id: string;
  source: 'Suricata' | 'Sentinel' | 'Entra ID';
  severity: 'Critique' | 'Haute' | 'Modérée';
  sourceIp: string;
  verdict: 'Escalade N2' | 'En cours' | 'Faux positif';
}

export function prioritizeQueue(alerts: SocAlert[]) {
  const rank = { Critique: 3, Haute: 2, Modérée: 1 };
  return [...alerts].sort((a, b) => rank[b.severity] - rank[a.severity]);
}`,
  },
  {
    id: 'cyberland',
    title: 'Cyberland — Plateforme interactive de pratique en cybersécurité',
    category: 'Cybersécurité',
    year: '2026',
    role: 'Développement Full-Stack & Design UX/UI',
    summary:
      'Application web pédagogique réunissant des modules progressifs, des mises en situation pratiques (analyse réseau, Linux CLI, requêtes SQL, défense SIEM) et un suivi de progression clair.',
    challenge:
      'Rendre l’apprentissage des fondamentaux de la cybersécurité et des réseaux accessible, structuré et concret sans noyer l’utilisateur sous une interface surchargée.',
    solution:
      'Conception d’un portail éditorial épuré avec parcours par thématiques, fiches pratiques interactives et suivi de complétion pensé selon les principes UX/UI travaillés à l’IFAPME.',
    outcomes: [
      'Parcours modulaires couvrant TCP/IP, Wireshark, Linux en ligne de commande et SQL',
      'Interface responsive et accessible favorisant la concentration lors des labs',
      'Suivi clair des compétences acquises et des scénarios résolus',
    ],
    stack: ['React', 'TypeScript', 'UX/UI Design', 'Linux / SQL', 'Cybersécurité'],
    visualKey: 'cyberland',
    codeLanguage: 'TypeScript',
    codeSnippet: `export interface LabModule {
  code: string;
  title: string;
  domain: 'Réseau' | 'Systèmes' | 'SIEM';
  completedSteps: number;
  totalSteps: number;
}

export const completionRate = (m: LabModule) =>
  Math.round((m.completedSteps / m.totalSteps) * 100);`,
  },
  {
    id: 'fieldpulse',
    title: 'FieldPulse — Portail d’interventions télécom & rapports clients',
    category: 'Full-Stack',
    year: '2026',
    role: 'Conception UX/UI & Développement Full-Stack',
    summary:
      'Application web métier pensée pour les techniciens terrain : organisation des tournées fibre/VDSL, saisie structurée des diagnostics et génération instantanée de comptes rendus clients.',
    challenge:
      'Sur le terrain, enchaîner plus de six interventions par jour exige de documenter chaque diagnostic (fibre, VDSL, VoIP, routeur) sans perdre de temps administratif et en informant clairement le client à chaque étape.',
    solution:
      'Architecture front-end modulaire couplée à une API .NET et une base SQL relationnelle. Le formulaire guidé adapte ses points de contrôle selon le type de raccordement et produit un rapport PDF/web lisible dès la clôture.',
    outcomes: [
      'Saisie guidée par type d’intervention (Fibre, VDSL, VoIP, Baie entreprise)',
      'Historique structuré par client avec priorisation claire des urgences',
      'Génération directe d’un rapport d’intervention prêt à partager',
    ],
    stack: ['Angular', 'TypeScript', '.NET', 'SQL', 'Responsive UX'],
    visualKey: 'fieldpulse',
    imageUrl: '/src/assets/images/brand_fieldpulse_spread_1796602218465.jpg',
    imageAlt: 'Présentation éditoriale du tableau de bord web FieldPulse sur pierre architecturale',
    codeLanguage: 'TypeScript',
    codeSnippet: `interface InterventionReport {
  ticketRef: string;
  lineType: 'Fibre' | 'VDSL' | 'VoIP';
  priority: 'Normale' | 'Haute' | 'Critique';
  checksCompleted: string[];
  clientNotifiedAt: string;
}

export function buildClientSummary(report: InterventionReport): string {
  return \`\${report.ticketRef} · \${report.lineType} — \${report.checksCompleted.length} contrôles validés\`;
}`,
  },
  {
    id: 'sentinelboard',
    title: 'SentinelBoard — Interface de triage d’alertes SOC niveau 1',
    category: 'Cybersécurité',
    year: '2026',
    role: 'Développement Front-End & Ergonomie de données',
    summary:
      'Console pédagogique inspirée des labs Splunk, Google Chronicle et Microsoft Sentinel pour filtrer les journaux, qualifier les alertes réseau et préparer les notes d’escalade.',
    challenge:
      'Les consoles SIEM brutes présentent souvent une forte densité d’informations qui ralentit la première analyse lors d’un triage de niveau 1.',
    solution:
      'Conception d’une interface React/TypeScript à contraste maîtrisé, avec filtres par source (Suricata, Entra ID, pare-feu), lecture tabulaire des journaux et gabarit d’escalade documentée.',
    outcomes: [
      'Filtrage instantané par sévérité, protocole et source d’événement',
      'Mise en forme tabulaire rigoureuse des adresses IP et horodatages',
      'Export structuré d’une fiche d’escalade vers les analystes niveau 2',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'SIEM / SOC L1', 'Suricata'],
    visualKey: 'sentinelboard',
    codeLanguage: 'TypeScript',
    codeSnippet: `export function qualifyAlert(severity: number, knownAsset: boolean) {
  if (severity >= 8 && knownAsset) return 'Escalade N2 immédiate';
  if (severity >= 5) return 'Analyse journaux & corrélation';
  return 'Surveillance standard & archivage';
}`,
  },
  {
    id: 'helpdeskflow',
    title: 'HelpDesk Flow — Gestion de tickets et escalade niveau 2',
    category: 'Full-Stack',
    year: '2025',
    role: 'Développement .NET / Angular',
    summary:
      'Application web de suivi d’incidents matériels, logiciels et réseau (VoIP, IPTV, Outlook, routeurs) avec qualification guidée, SLA et base de procédures.',
    challenge:
      'Lors du passage du niveau 1 au niveau 2, les tickets incomplets allongent inutilement les délais de résolution et obligent à recontacter l’utilisateur.',
    solution:
      'Workflow d’encodage progressif imposant les vérifications essentielles avant escalade, couplé à une recherche rapide de procédures éprouvées et à une vue chronologique de chaque incident.',
    outcomes: [
      'Encodage complet et standardisé des diagnostics avant escalade',
      'Consultation rapide des procédures par catégorie matérielle ou réseau',
      'Suivi clair du cycle de vie jusqu’à la clôture et au compte rendu',
    ],
    stack: ['Angular', 'C# / .NET', 'API REST', 'SQL', 'Gestion d’incidents'],
    visualKey: 'helpdeskflow',
    codeLanguage: 'C#',
    codeSnippet: `public sealed record TicketEscalationDto(
    string TicketId,
    string Category,
    string InitialAnalysis,
    bool DiagnosticsAttached
);

public static bool CanEscalateToTier2(TicketEscalationDto dto) =>
    dto.DiagnosticsAttached && !string.IsNullOrWhiteSpace(dto.InitialAnalysis);`,
  },
  {
    id: 'ateliermeuse',
    title: 'Atelier Meuse — Système de design & vitrine éditoriale UX/UI',
    category: 'UX/UI',
    year: '2025',
    role: 'Design UX/UI & Intégration Web (IFAPME Liège)',
    summary:
      'Refonte complète de l’expérience utilisateur et création d’une bibliothèque de composants accessibles WCAG AA pour un studio d’architecture intérieure liégeois.',
    challenge:
      'Mettre en valeur des projets visuels riches tout en conservant une navigation fluide sur mobile et un temps de chargement minimal.',
    solution:
      'Définition d’une grille éditoriale 12 colonnes, hiérarchie typographique lisible, contraste vérifié et intégration React/CSS moderne sans surcharge visuelle.',
    outcomes: [
      'Audit ergonomique, parcours utilisateurs et maquettes responsives',
      'Système de grilles, typographie et composants documentés',
      'Conformité contraste WCAG AA et navigation clavier complète',
    ],
    stack: ['UX/UI Design', 'React', 'HTML5 / CSS3', 'Tailwind CSS', 'Accessibilité'],
    visualKey: 'ateliermeuse',
    imageUrl: '/src/assets/images/brand_atelier_monograph_1796602217365.jpg',
    imageAlt: 'Cahier de charte graphique suisse noir, vermillon et grège avec maquettes UX/UI pour Atelier Meuse',
    codeLanguage: 'CSS',
    codeSnippet: `:root {
  --surface-canvas: #f8f9fa;
  --ink-primary: #0f172a;
  --accent-action: #2563eb;
  --radius-card: 16px;
}

.editorial-headline {
  font-size: clamp(2.1rem, 3.8vw, 3.5rem);
  text-wrap: balance;
}`,
  },
  {
    id: 'netdoc',
    title: 'NetDoc — Cartographie d’infrastructures & baies de brassage',
    category: 'Cybersécurité',
    year: '2024',
    role: 'Conception & Développement Front-End',
    summary:
      'Outil web léger permettant de consulter les schémas d’implantation, documenter le câblage Cat. 6 et suivre les ports de baies de brassage en entreprise.',
    challenge:
      'La documentation réseau en PME est souvent dispersée entre plans papier et feuilles de calcul obsolètes lors des maintenances curatives.',
    solution:
      'Visualiseur interactif en SVG permettant d’inspecter chaque port d’un bandeau de brassage, son VLAN associé et la dernière date de maintenance enregistrée.',
    outcomes: [
      'Lecture visuelle immédiate des ports actifs, VoIP et liaisons montantes',
      'Recherche par numéro de prise murale ou équipement connecté',
      'Historique de maintenance préventive et curative centralisé',
    ],
    stack: ['TypeScript', 'React', 'SVG interactif', 'TCP/IP', 'Documentation IT'],
    visualKey: 'netdoc',
    imageUrl: '/src/assets/images/brand_network_system_1796602218678.jpg',
    imageAlt: 'Photographie industrielle suisse d’équipements réseau noirs mats et câble fibre vermillon sur pierre claire pour NetDoc',
    codeLanguage: 'TypeScript',
    codeSnippet: `export interface PatchPort {
  portNumber: number;
  wallOutlet: string;
  vlan: 'DATA' | 'VOIP' | 'UPLINK' | 'LIBRE';
  cableSpec: 'Cat. 6' | 'Fibre OM3';
}`,
  },
];

export interface CyberLabScenario {
  id: string;
  code: string;
  tool: string;
  title: string;
  severity: 'Critique' | 'Haute' | 'Modérée';
  sourceIp: string;
  targetAsset: string;
  rawLog: string;
  queryLabel: string;
  queryCode: string;
  triageSteps: string[];
  decision: string;
}

export const CYBER_LAB_SCENARIOS: CyberLabScenario[] = [
  {
    id: 'siem-ssh',
    code: 'LAB-01',
    tool: 'Splunk · Google Chronicle',
    title: 'Force brute SSH détectée sur serveur Linux',
    severity: 'Critique',
    sourceIp: '185.220.101.42',
    targetAsset: 'srv-app-linux-02 · TCP/22',
    rawLog:
      '2026-03-14T14:08:21Z sshd[4821]: Failed password for invalid user admin from 185.220.101.42 port 51904 ssh2 (47 tentatives en 90s)',
    queryLabel: 'Requête SIEM (SPL)',
    queryCode: `index=linux_auth sourcetype=linux_secure "Failed password"
| stats count by src_ip, host, user
| where count > 20
| sort - count`,
    triageSteps: [
      'Vérifier la réputation de l’IP externe et confirmer l’absence de connexion réussie (Accepted password).',
      'Contrôler l’exposition du port 22 sur le pare-feu périmétrique et les règles fail2ban.',
      'Documenter les horodatages et préparer l’escalade vers l’équipe infrastructure / SOC N2.',
    ],
    decision: 'Blocage IP périmétrique & escalade documentée niveau 2',
  },
  {
    id: 'suricata-dns',
    code: 'LAB-02',
    tool: 'IDS Suricata · Wireshark',
    title: 'Tunneling DNS suspect depuis un poste Windows 11',
    severity: 'Haute',
    sourceIp: '10.0.12.44',
    targetAsset: 'wkst-compta-14 · UDP/53',
    rawLog:
      '[**] [1:2027865:3] ET POLICY Suspicious High-Entropy DNS TXT Query [**] {UDP} 10.0.12.44:54312 -> 10.0.0.2:53',
    queryLabel: 'Capture réseau (tcpdump)',
    queryCode: `sudo tcpdump -i eth0 host 10.0.12.44 and port 53 -nn -vv
# Filtrage Wireshark :
dns.qry.type == 16 && ip.src == 10.0.12.44`,
    triageSteps: [
      'Inspecter la fréquence et la longueur des sous-domaines TXT dans Wireshark.',
      'Croiser le processus émetteur sur le poste Windows 11 via Microsoft Defender.',
      'Isoler le poste si la résolution pointe vers un domaine récemment enregistré non reconnu.',
    ],
    decision: 'Isolation réseau du poste via Defender & analyse forensique',
  },
  {
    id: 'entra-iam',
    code: 'LAB-03',
    tool: 'Microsoft Sentinel · Entra ID',
    title: 'Voyage impossible & échecs MFA sur compte entreprise',
    severity: 'Critique',
    sourceIp: '91.214.124.19',
    targetAsset: 'Entra ID · compte direction@pme.be',
    rawLog:
      'SigninLogs | UserPrincipalName=direction@pme.be | Location=RO (12 min après session BE Liège) | ResultType=50074 (MFA Required)',
    queryLabel: 'Requête Sentinel (KQL)',
    queryCode: `SigninLogs
| where TimeGenerated > ago(24h)
| where UserPrincipalName == "direction@pme.be"
| project TimeGenerated, IPAddress, Location, ResultType, AppDisplayName
| order by TimeGenerated desc`,
    triageSteps: [
      'Confirmer l’anomalie géographique entre les deux adresses IP et vérifier l’absence de VPN légitime.',
      'Révoquer les jetons de session actifs dans Microsoft Entra ID et imposer une réinitialisation du mot de passe.',
      'Vérifier les règles de transfert de messagerie Outlook pour exclure toute persistance.',
    ],
    decision: 'Révocation des sessions Entra ID & notification utilisateur',
  },
  {
    id: 'voip-scan',
    code: 'LAB-04',
    tool: 'TCP/IP · SQL · Analyse Réseau',
    title: 'Balayage SYN sur le VLAN téléphonie VoIP interne',
    severity: 'Modérée',
    sourceIp: '10.0.20.89',
    targetAsset: 'VLAN VoIP · SIP 5060–5061',
    rawLog:
      'TCP SYN scan detected: 10.0.20.89 -> 10.0.30.0/24 ports [5060, 5061, 80, 443] (142 paquets SYN sans ACK)',
    queryLabel: 'Vérification inventaire (SQL)',
    queryCode: `SELECT hostname, mac_address, vlan, last_maintenance
FROM network_assets
WHERE ip_address = '10.0.20.89'
   OR vlan = 'VOIP';`,
    triageSteps: [
      'Identifier l’équipement correspondant à 10.0.20.89 dans la table d’inventaire SQL et la baie de brassage.',
      'Vérifier si une maintenance réseau ou un scan interne planifié est en cours.',
      'Consigner le résultat dans l’outil de ticketing et clôturer ou isoler le port switch concerné.',
    ],
    decision: 'Vérification switch / inventaire & clôture documentée',
  },
];

export interface CyberArsenalGroup {
  number: string;
  title: string;
  subtitle: string;
  tools: string[];
}

export const CYBER_ARSENAL: CyberArsenalGroup[] = [
  {
    number: '01',
    title: 'SIEM & Surveillance SOC L1',
    subtitle: 'Certificat Google en cybersécurité (2026)',
    tools: [
      'Splunk & Google Chronicle (corrélation de journaux)',
      'Qualification et priorisation d’alertes niveau 1',
      'Détection réseau IDS Suricata',
      'Rédaction de comptes rendus et escalade N2',
    ],
  },
  {
    number: '02',
    title: 'Écosystème Sécurité Microsoft',
    subtitle: 'Microsoft Cybersecurity Analyst (en cours)',
    tools: [
      'Microsoft Sentinel (SIEM cloud & requêtes KQL)',
      'Microsoft Defender (protection endpoints)',
      'Microsoft Entra ID (identités, accès & MFA)',
      'Durcissement Windows 11 & environnement Citrix',
    ],
  },
  {
    number: '03',
    title: 'Réseaux, Paquets & Systèmes',
    subtitle: '19 ans de terrain IT & télécom',
    tools: [
      'Wireshark & tcpdump (inspection de trafic)',
      'Protocoles TCP/IP, routage, VoIP, fibre & VDSL',
      'Linux en ligne de commande & requêtes SQL',
      'Gestion d’incidents N2 et continuité d’exploitation',
    ],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    period: '10/2019 – aujourd’hui',
    role: 'Installateur télécom indépendant',
    company: 'Activité indépendante',
    location: 'Belgique',
    highlights: [
      'Diagnostic et dépannage réseau sur site pour particuliers et entreprises, plus de 6 interventions par jour avec priorisation des urgences.',
      'Mise en service de raccordements fibre optique, VDSL, VoIP et routeurs.',
      'Rapport écrit après chaque intervention et information du client à chaque étape.',
    ],
  },
  {
    period: '10/2014 – 09/2019',
    role: 'Installateur télécom',
    company: 'Janssens Field Services',
    location: 'Liège',
    highlights: [
      'Installation, configuration et maintenance préventive et curative d’infrastructures réseau en entreprise.',
      'Lecture de schémas d’implantation et gestion de la documentation technique.',
    ],
  },
  {
    period: '08/2007 – 10/2014',
    role: 'Technicien support niveau 2 (helpdesk)',
    company: 'T-Europe',
    location: 'Herstal',
    highlights: [
      'Identification, qualification et priorisation des incidents matériels, logiciels et réseau (IPTV, VoIP, modems, routeurs, PC, Outlook).',
      'Encodage complet des tickets, premières analyses et résolution des incidents de premier et deuxième niveau.',
      'Escalade documentée vers les équipes expertes, suivi jusqu’à résolution et comptes rendus détaillés.',
    ],
  },
];

export const EDUCATIONS: EducationItem[] = [
  {
    period: '2025 – 2027 (en cours)',
    title: 'Développeur web et designer UX/UI',
    institution: 'IFAPME, Liège',
    category: 'Formation',
  },
  {
    period: '2026',
    title: 'Certificat Google en cybersécurité (Google Cybersecurity Certificate)',
    institution: 'Google · SOC niveau 1, SIEM, analyse de journaux',
    category: 'Certification',
  },
  {
    period: 'En cours',
    title: 'Microsoft Cybersecurity Analyst Professional Certificate',
    institution: 'Microsoft, Coursera · Sentinel, Defender, Entra ID',
    category: 'Certification',
  },
  {
    period: '2026',
    title: 'Certification Google en intelligence artificielle',
    institution: 'Google',
    category: 'Certification',
  },
  {
    period: '2020 – 2021',
    title: 'Développeur .NET / Angular',
    institution: 'Technofutur TIC, Gosselies',
    category: 'Formation',
  },
  {
    period: '2001 – 2004',
    title: 'Graduat en informatique, programmation (Bac+3)',
    institution: 'INPRES, Liège',
    category: 'Formation',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    number: '01.',
    title: 'Développement Web & UX/UI',
    description:
      'Conception d’interfaces claires, composants responsives et logique applicative front-end et back-end.',
    items: [
      'TypeScript, JavaScript, HTML5 & CSS3 moderne',
      'React, Angular et architecture par composants',
      'Développement .NET / C# et requêtes SQL',
      'Design UX/UI, maquettage, hiérarchie visuelle et accessibilité',
      'Documentation technique et comptes rendus structurés',
    ],
  },
  {
    number: '02.',
    title: 'Cybersécurité & Analyse SOC L1',
    description:
      'Approche orientée sécurité acquise par des labs pratiques SIEM, analyse réseau et gestion des identités.',
    items: [
      'SIEM : Splunk, Google Chronicle et Microsoft Sentinel',
      'Microsoft Defender et Entra ID (identités et accès)',
      'Analyse de journaux et détection IDS Suricata',
      'Inspection de trafic réseau avec Wireshark et tcpdump',
      'Veille et usage pratique de l’intelligence artificielle',
    ],
  },
  {
    number: '03.',
    title: 'Réseaux, Systèmes & Exploitation',
    description:
      'Socle opérationnel forgé par 19 ans de terrain et 7 ans de gestion d’incidents en support niveau 2.',
    items: [
      'TCP/IP, routeurs, modems, VoIP, IPTV, fibre optique et VDSL',
      'Câblage Cat. 6, baies de brassage et schémas d’implantation',
      'Windows 11, environnement Citrix et Linux en ligne de commande',
      'Qualification, priorisation, ticketing et escalade d’incidents N2',
      'Relation client directe et vulgarisation technique',
    ],
  },
];
