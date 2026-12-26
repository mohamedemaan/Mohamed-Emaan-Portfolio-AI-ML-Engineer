export type SectionId =
  | 'hero'
  | 'about'
  | 'projects'
  | 'experience'
  | 'certifications'
  | 'contact';

export interface CameraWaypoint {
  position: [number, number, number];
  target: [number, number, number];
  waveAmplitude: number;
  accentShift: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  category: 'AI / ML' | 'Full-Stack AI' | 'Decision Systems';
  liveUrl?: string;
  repoUrl?: string;
  metrics: { label: string; value: string }[];
  highlights: string[];
  stack: string[];
}

export interface SkillGroup {
  category: string;
  accent: 'cyan' | 'indigo' | 'emerald';
  items: string[];
}

export interface InternshipItem {
  role: string;
  company: string;
  location: string;
  period: string;
  project?: string;
  highlights: string[];
  stack: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  score: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  meta: string;
  details: string;
}

export const CANDIDATE_PROFILE = {
  name: 'Mohamed Emaan A',
  role: 'AI / ML Engineer',
  tagline:
    'Designing production-grade forecasting engines, anomaly detection pipelines, and Retrieval-Augmented Generation systems.',
  summary:
    'Final-year B.Tech Artificial Intelligence and Data Science student specializing in Machine Learning, Predictive Analytics, and Generative AI systems. Experienced in designing end-to-end ML pipelines, sales forecasting, anomaly detection, and Retrieval-Augmented Generation (RAG) workflows using Python, Scikit-learn, Statsmodels, FAISS, and Gemini API. Proven ability to deploy scalable, production-ready AI applications integrated with FastAPI, Next.js, and modern SQL/NoSQL databases.',
  location: 'Ayyampettai, Thanjavur, Tamil Nadu, India',
  phone: '+91 9566973429',
  email: 'mohamedemaan.a@gmail.com',
  linkedin: 'https://linkedin.com/in/mohamed-emaan-05b829408',
  github: 'https://github.com/mohamedemaan',
  portraitPath: '/portrait.png',
  languages: [
    { name: 'English', level: 'Professional Working Proficiency' },
    { name: 'Tamil', level: 'Native' },
  ],
};

const rawBaseUrl = import.meta.env.BASE_URL ?? '/';
const normalizedBaseUrl = rawBaseUrl.endsWith('/') ? rawBaseUrl : `${rawBaseUrl}/`;

export const PROFILE_ACTIONS = {
  linkedin: {
    url: CANDIDATE_PROFILE.linkedin,
    label: 'LinkedIn',
    ariaLabel: 'Open LinkedIn profile',
  },
  github: {
    url: CANDIDATE_PROFILE.github,
    label: 'GitHub',
    ariaLabel: 'Open GitHub profile',
  },
  resume: {
    url: `${normalizedBaseUrl}resume/Mohamed_Emaan_Final_HR_Resume.pdf`,
    filename: 'Mohamed_Emaan_Final_HR_Resume.pdf',
    label: 'Download CV',
    ariaLabel: 'Download resume PDF',
  },
  phone: {
    href: `tel:${CANDIDATE_PROFILE.phone.replace(/\s+/g, '')}`,
    display: '+91 95669 73429',
    label: 'Call me',
    ariaLabel: 'Call +91 95669 73429',
  },
} as const;

export const SECTION_WAYPOINTS: Record<SectionId, CameraWaypoint> = {
  hero: {
    position: [0, 2.2, 8.8],
    target: [0, 0.2, 0],
    waveAmplitude: 1.0,
    accentShift: 0.0,
  },
  about: {
    position: [-3.4, 1.6, 7.2],
    target: [0.8, 0.3, 0],
    waveAmplitude: 0.72,
    accentShift: 0.25,
  },
  projects: {
    position: [3.2, 2.8, 6.8],
    target: [-0.4, 0.1, 0],
    waveAmplitude: 1.25,
    accentShift: 0.5,
  },
  experience: {
    position: [-2.2, 3.4, 7.6],
    target: [0.2, -0.2, 0],
    waveAmplitude: 0.85,
    accentShift: 0.75,
  },
  certifications: {
    position: [2.4, 1.4, 7.4],
    target: [0, 0.3, 0],
    waveAmplitude: 0.95,
    accentShift: 0.9,
  },
  contact: {
    position: [0, 1.9, 6.2],
    target: [0, 0.4, 0],
    waveAmplitude: 0.65,
    accentShift: 1.0,
  },
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'AI & Machine Learning',
    accent: 'cyan',
    items: [
      'Supervised Learning',
      'Time-Series & Sales Forecasting',
      'Anomaly Detection',
      'Natural Language Processing (NLP)',
      'Large Language Models (LLMs)',
      'Retrieval-Augmented Generation (RAG)',
      'Prompt Engineering',
      'Data Cleaning & Analytics',
    ],
  },
  {
    category: 'ML Libraries & Frameworks',
    accent: 'indigo',
    items: [
      'Pandas',
      'NumPy',
      'Scikit-learn',
      'Statsmodels',
      'Matplotlib',
      'FAISS',
      'Gemini API',
      'Ollama',
    ],
  },
  {
    category: 'Programming & Databases',
    accent: 'emerald',
    items: [
      'Python',
      'SQL',
      'JavaScript',
      'TypeScript',
      'Java',
      'PostgreSQL',
      'MySQL',
      'MongoDB',
      'SQLite',
    ],
  },
  {
    category: 'Backend, Frontend & DevOps',
    accent: 'cyan',
    items: [
      'FastAPI',
      'Node.js',
      'Express.js',
      'Flask',
      'React.js',
      'Next.js',
      'Tailwind CSS',
      'REST APIs',
      'Streamlit',
      'Docker & Compose',
      'Prometheus & Grafana',
      'Nginx & JWT',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'salesmind-ai',
    title: 'SalesMind AI',
    subtitle: 'AI-Powered Sales Forecasting & Intelligence Platform',
    period: 'Individual Project • 2026',
    category: 'AI / ML',
    liveUrl: 'https://ai-powered-sales-intelligence-forec.vercel.app/',
    repoUrl: 'https://github.com/mohamedemaan/AI-Powered-Sales-Intelligence-Forecasting-Platform',
    metrics: [
      { label: 'Records Processed', value: '10,194+' },
      { label: 'Gross Sales Dataset', value: '$2.32M' },
      { label: 'Anomalies Flagged', value: '434' },
      { label: 'Core Modules', value: '13' },
    ],
    highlights: [
      'Engineered an end-to-end AI sales analytics and forecasting platform processing 10,194+ records across 1,862 SKUs and 5,111 unique orders ($2.32M gross sales dataset).',
      'Built automated data ingestion, cleaning, and statistical forecasting pipelines using Python, Pandas, Scikit-learn, and Statsmodels.',
      'Developed an automated anomaly detection workflow that flagged 434 data anomalies alongside inventory intelligence and scenario simulation modules.',
      'Integrated a Gemini-powered AI Advisor and a FAISS vector-based RAG Knowledge Assistant for natural-language business insights.',
      'Deployed full-stack architecture with FastAPI, Next.js, PostgreSQL, Docker, Prometheus, and Grafana with model health monitoring across 13 core modules.',
    ],
    stack: [
      'Python',
      'FastAPI',
      'Next.js',
      'Scikit-learn',
      'Statsmodels',
      'FAISS',
      'Gemini API',
      'PostgreSQL',
      'Docker',
      'Prometheus',
      'Grafana',
    ],
  },
  {
    id: 'hexamind',
    title: 'HEXAMIND',
    subtitle: 'AI-Based Agriculture Decision Support Platform',
    period: 'ML Microservices & Web Dashboard',
    category: 'Decision Systems',
    metrics: [
      { label: 'ML Microservices', value: '4 Core' },
      { label: 'Inference Layer', value: 'Flask API' },
      { label: 'Assistant', value: 'AI Chatbot' },
      { label: 'Data Store', value: 'MySQL' },
    ],
    highlights: [
      'Built multi-module machine learning microservices for crop yield prediction, plant disease detection, seed recommendation, and crop rotation planning.',
      'Integrated an AI chatbot assistant and ML inference endpoints via Flask with a PHP/MySQL web dashboard to deliver real-time, data-driven agricultural recommendations.',
    ],
    stack: ['Python', 'Flask', 'Machine Learning', 'PHP', 'MySQL', 'REST APIs'],
  },
  {
    id: 'ahnaf-co',
    title: 'Ahnaf & Co',
    subtitle: 'AI-Enhanced Full-Stack E-Commerce Platform',
    period: 'Individual Project • April 2026 – May 2026',
    category: 'Full-Stack AI',
    liveUrl: 'https://ahnaf-co.vercel.app/',
    repoUrl: 'https://github.com/mohamedemaan/ahnaf-co',
    metrics: [
      { label: 'Architecture', value: 'Dual Portal' },
      { label: 'LLM Engine', value: 'Ollama' },
      { label: 'Catalog Ops', value: 'Bulk CSV' },
      { label: 'Security', value: 'JWT + OTP' },
    ],
    highlights: [
      'Developed a scalable MERN e-commerce platform (MongoDB, Express.js, React.js, Node.js) with separate customer storefront and admin management portals.',
      'Integrated Ollama-powered LLM workflows to automate product description generation and power intelligent customer support.',
      'Implemented bulk CSV product catalog ingestion, JWT/OTP authentication, persistent cart logic, and end-to-end order tracking.',
    ],
    stack: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'Ollama', 'JWT/OTP', 'Tailwind CSS'],
  },
];

export const INTERNSHIPS: InternshipItem[] = [
  {
    role: 'Full-Stack Engineer Intern',
    company: 'Vebbox Software Solutions',
    location: 'Kumbakonam, Tamil Nadu (Remote)',
    period: 'July 2025 – August 2025',
    project: 'Medilab Healthcare Web Application',
    highlights: [
      'Built and deployed responsive modules for Medilab, a healthcare and medical web application, using HTML5, CSS3, Bootstrap, and Flexbox.',
      'Structured patient appointment workflows, doctor directory views, and inquiry forms to streamline user interaction.',
      'Collaborated using Git version control while maintaining modular, production-ready frontend code.',
    ],
    stack: ['HTML5', 'CSS3', 'Bootstrap', 'Flexbox', 'Git'],
  },
  {
    role: 'Full-Stack Engineer Intern',
    company: 'Marcellotech',
    location: 'Tiruchirappalli, Tamil Nadu (Remote)',
    period: 'January 2024 – February 2024',
    highlights: [
      'Contributed to end-to-end e-commerce web application development across frontend interfaces and backend logic.',
      'Gained hands-on experience in web architecture, API workflows, and collaborative software engineering practices.',
    ],
    stack: ['Frontend UI', 'Backend Logic', 'REST APIs', 'Git'],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: 'B.Tech in Artificial Intelligence and Data Science',
    institution: 'CARE College of Engineering, Trichy (Anna University)',
    period: '2023 – 2027 (Pursuing)',
    score: 'CGPA: 6.65',
  },
  {
    degree: 'Higher Secondary (Class XII)',
    institution: 'Anjuman Matric HSS, Thanjavur',
    period: '2023',
    score: '51%',
  },
  {
    degree: 'Secondary (Class X)',
    institution: 'Anjuman Matric HSS, Thanjavur',
    period: '2021',
    score: 'Passed',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: 'Machine Learning for Natural Language Processing',
    issuer: 'AWS Academy',
    meta: '20-Hour Specialized Training • Credly Digital Badge',
    details:
      'Completed specialized training in end-to-end ML pipelines, text preprocessing, and AWS cloud data science workflows.',
  },
  {
    title: 'Python (Basic)',
    issuer: 'HackerRank',
    meta: 'Credential ID: F216DAB86985',
    details:
      'Verified proficiency in Python data structures, control flow, modular functions, and algorithmic problem-solving.',
  },
  {
    title: 'First Prize — Inter-College Coding Event',
    issuer: 'Competitive Programming Award',
    meta: '1st Place Winner',
    details:
      'Awarded first place in an external inter-college competitive programming event for algorithmic speed and accuracy.',
  },
];
