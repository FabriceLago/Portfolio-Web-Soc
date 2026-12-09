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
      identityTag: '01. Identité & charte visuelle',
      identityTitle: 'Palette chromatique & architecture de design',
      identityHint: 'Cliquez sur une teinte pour copier son code HEX',
      principlesTag: 'Principes & savoir-faire',
      principlesTitle: 'Du design d’interface à l’infrastructure fiable',
      principlesDesc:
        'Trois axes complémentaires pour concevoir, développer et sécuriser des produits web lisibles et durables.',
      projectsTag: '02. Applications & études de cas',
      projectsTitle: 'Projets web sélectionnés',
      projectsDesc:
        'De bastionSOC et Cyberland aux applications métier terrain : survolez une carte pour explorer le relief 3D et cliquez pour tester la démo interactive.',
      addProject: 'Ajouter un projet',
      demoAndCase: 'Démo & étude',
      experienceTag: '04. Parcours & qualifications',
      experienceTitle: 'Un socle technique forgé sur le terrain et actualisé en continu',
      expColumn: 'Expérience professionnelle',
      eduColumn: 'Formation & certifications',
      cvTag: '05. Curriculum Vitae · Document officiel PDF',
      cvTitle: 'Consultez ou téléchargez mon CV complet',
      cvDesc:
        'Retrouvez le détail de mes 19 années d’expérience IT et réseaux, mes formations IFAPME et Technofutur TIC, ainsi que mes certifications Google et Microsoft 2026.',
      cvPreview: 'Ouvrir l’aperçu',
      cvDownload: 'Télécharger le PDF',
      contactTag: '06. Discutons ensemble',
      contactTitle: 'Parlons de votre projet autour d’un café ou en visio',
      contactDesc:
        'Pas d’intermédiaire ni de discours commercial : vous échangez directement avec moi, que ce soit pour un poste en équipe (Web, UX/UI, SOC L1) ou un projet concret pour votre PME.',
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
      identityTag: '01. Visual Identity & Design System',
      identityTitle: 'Color guidelines & interface architecture',
      identityHint: 'Click any swatch to copy its HEX token',
      principlesTag: 'Craft & Expertise',
      principlesTitle: 'From clear interfaces to resilient infrastructure',
      principlesDesc:
        'Three complementary disciplines to design, engineer, and secure maintainable web products.',
      projectsTag: '02. Selected Work & Case Studies',
      projectsTitle: 'Featured web applications',
      projectsDesc:
        'From bastionSOC and Cyberland to field-service portals: hover cards for subtle 3D depth and click any project to launch its interactive demo and case study.',
      addProject: 'Add project',
      demoAndCase: 'Demo & study',
      experienceTag: '04. Background & Credentials',
      experienceTitle: 'Field-tested IT rigor paired with continuous upskilling',
      expColumn: 'Work experience',
      eduColumn: 'Education & certifications',
      cvTag: '05. Curriculum Vitae · Official PDF Document',
      cvTitle: 'Preview or download my full resume',
      cvDesc:
        'Review my 19 years in IT & telecom networks, IFAPME Web/UX/UI & Technofutur TIC .NET/Angular training, plus 2026 Google and Microsoft security credentials.',
      cvPreview: 'Open preview',
      cvDownload: 'Download PDF',
      contactTag: '06. Let’s talk',
      contactTitle: 'Let’s discuss your project over coffee or a quick call',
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
