export type Language = 'fr' | 'en';

export interface UiCopy {
  nav: {
    projects: string;
    cyber: string;
    offers: string;
    experience: string;
    cv: string;
    contactCta: string;
  };
  hero: {
    eyebrowRole: string;
    eyebrowLoc: string;
    headline: string;
    intro: string;
    ctaProjects: string;
    ctaBook: string;
    ctaCv: string;
    ctaBrief: string;
    metrics: { value: string; label: string }[];
  };
  sections: {
    identityTag: string;
    identityTitle: string;
    identityHint: string;
    principlesTag: string;
    principlesTitle: string;
    principlesDesc: string;
    projectsTag: string;
    projectsTitle: string;
    projectsDesc: string;
    addProject: string;
    demoAndCase: string;
    experienceTag: string;
    experienceTitle: string;
    expColumn: string;
    eduColumn: string;
    cvTag: string;
    cvTitle: string;
    cvDesc: string;
    cvPreview: string;
    cvDownload: string;
    contactTag: string;
    contactTitle: string;
    contactDesc: string;
    emailLabel: string;
    phoneLabel: string;
    locationLabel: string;
    langLabel: string;
    profilesLabel: string;
    configureLinks: string;
    noLinksHint: string;
    copy: string;
    copied: string;
  };
}

export const UI_COPY: Record<Language, UiCopy> = {
  fr: {
    nav: {
      projects: 'Projets',
      cyber: 'Cybersécurité',
      offers: 'Offres',
      experience: 'Parcours',
      cv: 'CV',
      contactCta: 'Me contacter',
    },
    hero: {
      eyebrowRole: 'Bonjour, je suis Fabrice · Web, UX/UI & Cybersécurité',
      eyebrowLoc: 'Flémalle / Liège',
      headline: 'J’aide les équipes IT et les PME à créer des outils web simples, beaux et sûrs',
      intro:
        'Depuis 19 ans, j’accompagne des clients sur le terrain et en support niveau 2. Aujourd’hui, j’apporte ce sens du concret au développement web (.NET, Angular, React), au design UX/UI (IFAPME Liège) et à la cybersécurité SOC niveau 1 — avec l’envie de construire des solutions claires et humaines.',
      ctaProjects: 'Voir mes réalisations',
      ctaBook: 'Prenons 15 min',
      ctaCv: 'Voir mon CV',
      ctaBrief: 'Synthèse recruteur (60s)',
      metrics: [
        { value: '19 ans', label: 'Au contact des utilisateurs, systèmes et réseaux terrain' },
        { value: '7 ans', label: 'À résoudre et escalader des incidents en support niveau 2' },
        { value: '6+ / jour', label: 'Clients dépannés chaque jour en autonomie (fibre, VDSL, VoIP)' },
        { value: '2026', label: 'Certificats Google Cybersécurité & IA obtenus en formation continue' },
      ],
    },
    sections: {
      identityTag: '01. Ma façon de concevoir',
      identityTitle: 'Un design calme, lisible et pensé pour de vraies personnes',
      identityHint: 'Les teintes que j’ai choisies · cliquez pour copier un code HEX',
      principlesTag: 'Ce que j’apporte à votre projet',
      principlesTitle: 'Du premier croquis sur papier jusqu’au réseau qui tient la route',
      principlesDesc:
        'Trois métiers qui se complètent au quotidien pour créer des outils web simples à prendre en main et sérieux sur le fond.',
      projectsTag: '02. Ce que j’ai construit',
      projectsTitle: 'Des projets nés du terrain et de mes formations',
      projectsDesc:
        'De bastionSOC et Cyberland aux outils métier inspirés de mes 19 ans sur la route : cliquez sur une réalisation pour lire l’histoire du projet et tester la démo.',
      addProject: 'Ajouter un projet',
      demoAndCase: 'Voir & tester',
      experienceTag: '04. Mon parcours',
      experienceTitle: '19 ans sur le terrain, et toujours la même envie d’apprendre',
      expColumn: 'Expérience professionnelle',
      eduColumn: 'Formation & certifications',
      cvTag: '05. Mon CV en un clic',
      cvTitle: 'Besoin de mon CV complet pour votre équipe ?',
      cvDesc:
        'Retrouvez le détail de mes 19 années d’expérience IT et réseaux, mes formations à l’IFAPME Liège et chez Technofutur TIC, ainsi que mes certificats Google et Microsoft 2026.',
      cvPreview: 'Consulter le CV',
      cvDownload: 'Télécharger en PDF',
      contactTag: '06. Discutons simplement',
      contactTitle: 'Parlons de votre besoin autour d’un café ou en visio',
      contactDesc:
        'Pas d’intermédiaire ni de discours commercial : vous échangez directement avec moi, que ce soit pour rejoindre votre équipe (Web, UX/UI, SOC L1) ou concrétiser un projet pour votre PME.',
      emailLabel: 'E-mail',
      phoneLabel: 'Téléphone',
      locationLabel: 'Localisation',
      langLabel: 'Langues & mobilité',
      profilesLabel: 'Profils publics',
      configureLinks: 'Mes liens',
      noLinksHint: 'Ajoutez vos liens LinkedIn, GitHub ou Calendly',
      copy: 'Copier',
      copied: 'Copié',
    },
  },
  en: {
    nav: {
      projects: 'Projects',
      cyber: 'Cybersecurity',
      offers: 'Services',
      experience: 'Experience',
      cv: 'Resume',
      contactCta: 'Contact me',
    },
    hero: {
      eyebrowRole: 'Hi, I’m Fabrice · Web, UX/UI & Cybersecurity',
      eyebrowLoc: 'Liège, Belgium',
      headline: 'I help IT teams and SMEs build web tools that feel clear, human, and secure',
      intro:
        'For 19 years, I’ve solved real-world issues face to face with clients and in Tier-2 support. Today I bring that field empathy into web development (.NET, Angular, React), UX/UI design (IFAPME Liège), and SOC L1 cybersecurity—building software people actually enjoy using.',
      ctaProjects: 'Explore my work',
      ctaBook: 'Let’s chat (15 min)',
      ctaCv: 'View Resume',
      ctaBrief: '60s Recruiter Brief',
      metrics: [
        { value: '19 yrs', label: 'Helping real users across IT systems & telecom networks' },
        { value: '7 yrs', label: 'Solving & escalating incidents in Tier-2 support' },
        { value: '6+ / day', label: 'Clients supported daily on-site with fiber, VDSL & VoIP' },
        { value: '2026', label: 'Google Cybersecurity & AI Certificates earned' },
      ],
    },
    sections: {
      identityTag: '01. How I design & build',
      identityTitle: 'Calm, readable design made for real people',
      identityHint: 'Colors I chose for this portfolio · click any swatch to copy HEX',
      principlesTag: 'What I bring to your team',
      principlesTitle: 'From first paper sketches to dependable systems',
      principlesDesc:
        'Three complementary crafts that help me design, build, and secure web tools people genuinely enjoy using.',
      projectsTag: '02. What I’ve built',
      projectsTitle: 'Projects shaped by real fieldwork and continuous training',
      projectsDesc:
        'From bastionSOC and Cyberland to practical field-service tools: open any project to read the story behind it and try the live demo.',
      addProject: 'Add project',
      demoAndCase: 'Explore & demo',
      experienceTag: '04. My journey',
      experienceTitle: '19 years in the field, still curious and learning every week',
      expColumn: 'Work experience',
      eduColumn: 'Education & certifications',
      cvTag: '05. Resume in one click',
      cvTitle: 'Need my full resume for your hiring team?',
      cvDesc:
        'See the full timeline of my 19 years in IT & telecom networks, IFAPME Web/UX/UI & Technofutur TIC .NET/Angular training, plus 2026 Google and Microsoft security certificates.',
      cvPreview: 'Preview resume',
      cvDownload: 'Download PDF',
      contactTag: '06. Let’s talk',
      contactTitle: 'Let’s talk over coffee in Liège or a quick call',
      contactDesc:
        'No agency layers or sales pitch—you speak directly with me, whether for a full-time Web / UX/UI / SOC L1 role or a practical project for your business.',
      emailLabel: 'Email',
      phoneLabel: 'Phone',
      locationLabel: 'Location',
      langLabel: 'Languages & mobility',
      profilesLabel: 'Public profiles',
      configureLinks: 'Edit links',
      noLinksHint: 'Add your LinkedIn, GitHub, or Calendly links',
      copy: 'Copy',
      copied: 'Copied',
    },
  },
};
