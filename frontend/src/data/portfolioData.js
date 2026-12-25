export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
];

export const DEFAULT_PORTFOLIO = {
  profile: {
    full_name: 'Aryan Giri',
    role_badge: 'Aspiring Software Developer',
    headline_prefix: "Hi, I'm",
    headline_degree: 'B.Tech CSE (AI & ML)',
    summary:
      'Passionate about Software Development, DSA and building innovative solutions.',
    about_intro:
      "Hi, I'm Aryan Giri — a B.Tech CSE (AI & ML) student focused on software development and problem solving.",
    about_description:
      'Replace this paragraph with a brief professional description covering your coursework, engineering interests, and the types of software systems you enjoy building.',
    about_summary:
      'Replace this personal summary with your learning goals, collaboration style, and what opportunities you are currently seeking.',
    email: 'your.email@example.com',
    phone: '+91 XXXXX XXXXX',
    avatar_url: '/profile.jpg',
    resume_url: null,
    github_url: 'https://github.com/',
    linkedin_url: 'https://linkedin.com/',
    leetcode_url: 'https://leetcode.com/',
    instagram_url: 'https://instagram.com/',
  },
  education: [
    {
      id: 'edu-1',
      degree: 'B.Tech CSE (AI & ML)',
      institution: 'Bansal Institute',
      period: 'YYYY – YYYY (Editable)',
      summary: 'Replace with key coursework, focus areas, or academic notes.',
    },
    {
      id: 'edu-2',
      degree: 'Higher Secondary (Class XII)',
      institution: 'School Name (Placeholder)',
      period: 'YYYY – YYYY (Editable)',
      summary: 'Replace with your board, stream, or relevant academic details.',
    },
  ],
  skills: [
    { id: 'skill-1', name: 'C++', category: 'Languages', proficiency: 80 },
    { id: 'skill-2', name: 'Python', category: 'Languages', proficiency: 85 },
    { id: 'skill-3', name: 'JavaScript', category: 'Languages', proficiency: 70 },
    { id: 'skill-4', name: 'DSA', category: 'Core Concepts', proficiency: 78 },
    { id: 'skill-5', name: 'OOP', category: 'Core Concepts', proficiency: 75 },
    { id: 'skill-6', name: 'DBMS', category: 'Core Concepts', proficiency: 70 },
    { id: 'skill-7', name: 'React', category: 'Web & Backend', proficiency: 75 },
    { id: 'skill-8', name: 'FastAPI', category: 'Web & Backend', proficiency: 72 },
    { id: 'skill-9', name: 'PostgreSQL', category: 'Web & Backend', proficiency: 68 },
  ],
  certifications: [
    {
      id: 'cert-1',
      title: 'CS50P',
      issuer: 'Harvard University',
      issued_at: 'Date (Editable)',
      credential_url: 'https://example.com/certificate-cs50p',
    },
    {
      id: 'cert-2',
      title: 'Python Basics',
      issuer: 'Issuer Name (Placeholder)',
      issued_at: 'Date (Editable)',
      credential_url: 'https://example.com/certificate-python',
    },
    {
      id: 'cert-3',
      title: 'Workshops',
      issuer: 'Organizer Name (Placeholder)',
      issued_at: 'Date (Editable)',
      credential_url: 'https://example.com/certificate-workshop',
    },
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Restaurant Billing System',
      description:
        'Placeholder description: Automated billing and order management application for restaurants.',
      tech_stack: ['Python', 'SQL'],
      image_url: null,
      repo_url: 'https://github.com/',
      live_url: 'https://example.com/',
      featured: true,
    },
    {
      id: 'proj-2',
      title: 'Attendance Tracker',
      description:
        'Placeholder description: Clean student attendance tracking and reporting utility.',
      tech_stack: ['Python', 'FastAPI', 'React'],
      image_url: null,
      repo_url: 'https://github.com/',
      live_url: 'https://example.com/',
      featured: true,
    },
  ],
};
