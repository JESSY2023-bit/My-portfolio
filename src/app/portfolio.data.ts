export type Lang = 'fr' | 'en';
export type Text = Record<Lang, string>;

/** Portrait fondu dans l'en-tête. `null` : seul le dégradé s'affiche. */
export interface Portrait {
  wide: string;
  narrow: string;
  alt: Text;
}
export const PORTRAIT: Portrait | null = {
  wide: '/portrait.webp',
  narrow: '/portrait-mobile.webp',
  alt: { fr: 'Portrait de Jessy Odriv, la main au menton', en: 'Portrait of Jessy Odriv, hand on chin' },
};

export interface Project {
  title: Text;
  kind: Text;
  summary: Text;
  links: { label: Text; url: string }[];
}

export interface FeaturedProject extends Project {
  images: { src: string; alt: Text; width: number; height: number }[];
  shots: 'wide' | 'phones';
}

export interface SkillGroup {
  title: Text;
  context: Text;
  items: (string | Text)[];
}

export interface Milestone {
  year: string;
  date: Text;
  title: Text;
  place: string;
  details: Text[];
}

export const FEATURED: FeaturedProject[] = [
  {
    title: { fr: 'ArchiFlow', en: 'ArchiFlow' },
    kind: { fr: 'Projet personnel', en: 'Personal project' },
    summary: {
      fr: 'Le classeur numérique des entreprises : chaque document est rangé, suivi et visible seulement par les bonnes personnes.',
      en: 'A digital filing cabinet for companies: every document is filed, tracked and only visible to the right people.',
    },
    links: [],
    images: [{ src: '/projects/archiflow-dashboard.webp', alt: { fr: 'Tableau de bord d’ArchiFlow : documents, dépôts par mois et activité récente', en: 'ArchiFlow dashboard: documents, uploads per month and recent activity' }, width: 1600, height: 1000 }],
    shots: 'wide',
  },
  {
    title: { fr: 'ALIMMA', en: 'ALIMMA' },
    kind: { fr: 'Projet personnel, en développement', en: 'Personal project, in development' },
    summary: {
      fr: 'Une marketplace camerounaise fondée sur la confiance : le vendeur n’est payé qu’une fois l’article vérifié par l’acheteur.',
      en: 'A Cameroonian marketplace built on trust: the seller is only paid once the buyer has checked the item.',
    },
    links: [
      { label: { fr: 'Voir le site', en: 'Visit the site' }, url: 'https://alimma.vercel.app' },
      { label: { fr: 'GitHub', en: 'GitHub' }, url: 'https://github.com/JESSY2023-bit/ALIMMA' },
    ],
    images: [{ src: '/projects/alimma-home.webp', alt: { fr: 'Page d’accueil d’ALIMMA', en: 'ALIMMA home page' }, width: 1280, height: 800 }],
    shots: 'wide',
  },
  {
    title: { fr: 'E-KMER', en: 'E-KMER' },
    kind: { fr: 'Projet de fin de licence, en équipe de 5', en: 'Final-year team project, 5 developers' },
    summary: {
      fr: 'Acheter et vendre près de chez soi au Cameroun. J’y ai surtout construit l’administration et l’application des livreurs.',
      en: 'Buy and sell close to home in Cameroon. I mainly built the admin side and the delivery app.',
    },
    links: [
      { label: { fr: 'Boutique', en: 'Storefront' }, url: 'https://github.com/Brayann-hub-cmd/E-kmer' },
      { label: { fr: 'Admin', en: 'Admin' }, url: 'https://github.com/Brayann-hub-cmd/Admin-E-kmer' },
      { label: { fr: 'Livreur', en: 'Delivery' }, url: 'https://github.com/Brayann-hub-cmd/delivery_ekmer' },
    ],
    images: [
      { src: '/projects/e-kmer-home.webp', alt: { fr: 'Page d’accueil d’E-KMER sur mobile', en: 'E-KMER home page on mobile' }, width: 768, height: 1563 },
      { src: '/projects/e-kmer-products.webp', alt: { fr: 'Liste des produits d’E-KMER sur mobile', en: 'E-KMER product list on mobile' }, width: 768, height: 1563 },
    ],
    shots: 'phones',
  },
];

export const OTHER_PROJECTS: Project[] = [
  {
    title: { fr: 'Ce portfolio', en: 'This portfolio' },
    kind: { fr: 'Projet personnel', en: 'Personal project' },
    summary: { fr: 'Le site que vous visitez, en français et en anglais.', en: 'The site you are visiting, in French and English.' },
    links: [{ label: { fr: 'GitHub', en: 'GitHub' }, url: 'https://github.com/JESSY2023-bit/My-portfolio' }],
  },
  {
    title: { fr: 'Aliette Shopping', en: 'Aliette Shopping' },
    kind: { fr: 'Projet académique', en: 'Academic project' },
    summary: { fr: 'Une boutique de vêtements en ligne.', en: 'An online clothing store.' },
    links: [],
  },
  {
    title: { fr: 'Requêtes universitaires', en: 'University requests' },
    kind: { fr: 'Projet collaboratif', en: 'Team project' },
    summary: { fr: 'Pour déposer et suivre les requêtes des étudiants.', en: 'For students to file and track their requests.' },
    links: [],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: { fr: 'En production, au quotidien', en: 'In production, every day' },
    context: { fr: 'Utilisé en entreprise sur des applications livrées à des clients', en: 'Used at work on applications shipped to clients' },
    items: ['TypeScript', 'NestJS', 'MongoDB', 'Angular', 'API REST', 'Git & pull requests', 'Bitbucket', 'Postman'],
  },
  {
    title: { fr: 'Dans mes projets', en: 'In my projects' },
    context: { fr: 'Mis en œuvre sur ArchiFlow, ALIMMA, E-KMER et ce site', en: 'Used on ArchiFlow, ALIMMA, E-KMER and this site' },
    items: [
      'Python', 'Django', 'Django REST Framework', 'PostgreSQL', 'Redis', 'JWT',
      { fr: 'Gestion des rôles et permissions', en: 'Role-based access control' },
      'React', 'Vite', 'Redux Toolkit', 'Zustand', 'Recharts', 'Tailwind CSS', 'DaisyUI', 'i18next',
      { fr: 'Développement assisté par IA (Claude Code)', en: 'AI-assisted development (Claude Code)' },
    ],
  },
  {
    title: { fr: 'Qualité et DevOps', en: 'Quality and DevOps' },
    context: { fr: 'Mis en place de bout en bout sur ArchiFlow', en: 'Set up end to end on ArchiFlow' },
    items: ['Docker', 'Docker Compose', 'GitHub Actions (CI/CD)', 'Pytest', 'Vitest', 'Playwright', 'Nginx', 'Caddy (HTTPS)', { fr: 'Sauvegarde et restauration', en: 'Backup and restore' }],
  },
  {
    title: { fr: 'Conception', en: 'Design' },
    context: { fr: 'Pour réfléchir avant de coder', en: 'To think before coding' },
    items: ['UML (StarUML)', 'draw.io', 'Figma'],
  },
];

export const MILESTONES: Milestone[] = [
  {
    year: '2026',
    date: { fr: 'Juil. 2026, aujourd’hui', en: 'Jul 2026, now' },
    title: { fr: 'Stagiaire développeur full-stack', en: 'Full-stack developer intern' },
    place: 'LONDO Technology',
    details: [
      { fr: 'Développement de fonctionnalités sur des API NestJS / MongoDB utilisées en production', en: 'Building features on NestJS / MongoDB APIs running in production' },
      { fr: 'Optimisation de requêtes, correction d’anomalies et diagnostic d’incidents à partir des logs', en: 'Query optimisation, bug fixing and incident diagnosis from server logs' },
      { fr: 'Travail par tickets, pull requests et revue de code en équipe', en: 'Ticket-based work, pull requests and team code review' },
    ],
  },
  {
    year: '2026',
    date: { fr: '2026', en: '2026' },
    title: { fr: 'Licence en Génie Logiciel', en: 'Bachelor’s in Software Engineering' },
    place: 'IUT de Douala',
    details: [
      { fr: 'Projet de fin d’études : E-KMER, marketplace en équipe de 5', en: 'Final project: E-KMER, a marketplace built by a team of 5' },
    ],
  },
  {
    year: '2026',
    date: { fr: 'Juin 2026', en: 'June 2026' },
    title: { fr: 'ArchiFlow, du premier commit à la v1.0', en: 'ArchiFlow, from first commit to v1.0' },
    place: 'GitHub',
    details: [],
  },
  {
    year: '2025',
    date: { fr: 'Fév. – juin 2025', en: 'Feb – June 2025' },
    title: { fr: 'Stagiaire, cellule informatique', en: 'IT department intern' },
    place: 'NETCORE by Green Energy',
    details: [
      { fr: 'Support et activités de la cellule informatique, mise en pratique du développement', en: 'IT support and department work, applying development skills' },
    ],
  },
  {
    year: '2025',
    date: { fr: '2025', en: '2025' },
    title: { fr: 'DUT', en: 'Technology diploma (DUT)' },
    place: 'IUT de Douala',
    details: [],
  },
  {
    year: '2023',
    date: { fr: '2023', en: '2023' },
    title: { fr: 'Advanced Level', en: 'Advanced Level' },
    place: 'Divine International College',
    details: [],
  },
];
