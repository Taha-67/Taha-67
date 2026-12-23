import rawSnapshot from '../../data/contributions.json';

export const BASE = import.meta.env.BASE_URL;
export const withBase = (path: string): string =>
  `${BASE}${path.replace(/^\/+/, '')}`;

export const PROFILE = {
  name: 'Mohammed Taha',
  title: 'Software Developer & Creative Technologist',
  handle: 'Taha-67',
  githubUrl: 'https://github.com/Taha-67',
  instagramUrl: 'https://www.instagram.com/__taha88__/',
  instagramHandle: '__taha88__',
  siteUrl: 'https://taha-67.github.io/Taha-67/',
  repoUrl: 'https://github.com/Taha-67/Taha-67',
  education: {
    degree: 'Bachelor of Computer Applications (BCA)',
    institution: 'Bhawanipur Global Campus',
    year: 'Third Year',
  },
  // Approved public contact email (owner-approved 2026-12-20; overridable via PUBLIC_CONTACT_EMAIL).
  publicEmail: import.meta.env.PUBLIC_CONTACT_EMAIL || '07md.taha07@gmail.com',
  copyrightYear: 2026,
} as const;

export const PROJECTS = {
  gymstack: {
    repo: 'https://github.com/Taha-67/GymStack',
    site: 'https://taha-67.github.io/GymStack/',
    demo: 'https://taha-67.github.io/GymStack/demo/',
    release: 'https://github.com/Taha-67/GymStack/releases/tag/v2.0.0',
    releaseNotes: 'https://github.com/Taha-67/GymStack/blob/main/docs/releases/v2.0.0.md',
  },
  threadhub: {
    repo: 'https://github.com/Taha-67/ThreadHub',
    live: 'https://threadhub.alwaysdata.net/',
    preview: 'https://taha-67.github.io/ThreadHub/',
    release: 'https://github.com/Taha-67/ThreadHub/releases/tag/v2.0.0',
  },
  gymmane: {
    upstream: 'https://github.com/InlitX/GymMane',
    fork: 'https://github.com/Taha-67/GymMane',
    issue: 'https://github.com/InlitX/GymMane/issues/442',
    pr: 'https://github.com/InlitX/GymMane/pull/590',
    acknowledgement: 'https://github.com/InlitX/GymMane/pull/590#issuecomment-7712916131',
    release: 'https://github.com/InlitX/GymMane/releases/tag/v2.9.0',
    icon: 'art/gymmane-icon.webp',
  },
} as const;

export const SKILL_MARKS: Record<string, string> = {
  Java: 'java',
  PHP: 'php',
  Dart: 'dart',
  TypeScript: 'typescript',
  Python: 'python',
  HTML: 'html5',
  CSS: 'css3',
  JavaScript: 'javascript',
  Astro: 'astro',
  'Node.js': 'nodejs',
  JavaFX: 'javafx',
  Flutter: 'flutter',
  Maven: 'maven',
  SQLite: 'sqlite',
  MariaDB: 'mariadb',
  SQL: 'sql',
  'Adobe Lightroom': 'lightroom',
  'C': 'c',
  'C++': 'cplusplus',
  'PowerShell': 'powershell',
  'Chrome DevTools': 'googlechrome',
  'Playwright MCP': 'playwright',
  'Adobe Premiere Pro': 'adobepremierepro',
  'Adobe Photoshop': 'adobephotoshop',
  'Adobe After Effects': 'adobeaftereffects',
  'Canva': 'canva',
  'Figma': 'figma',
  'Framer': 'framer',
  'Blender': 'blender',
  'Notion': 'notion',
  'Slack': 'slack',
  'Discord': 'discord',
  'Google Workspace': 'google',
  'Gemini': 'googlegemini',
  'Claude': 'claude',
  'ChatGPT': 'openai',
  'ElevenLabs': 'elevenlabs',
  'Antigravity': 'antigravity',
  'Codex': 'codex',
  'NotebookLM': 'notebooklm',
  'OpenCode': 'opencode',
  'Google Veo 3.1': 'google',
  'Google AI Studio': 'aistudio.png',
  'CapCut': 'capcut.png',
  'Microsoft 365': 'm365.png',
  'Higgsfield': 'higgsfield.png',
  'DaVinci Resolve': 'davinci-resolve',
  MCP: 'mcp',
  Git: 'git',
  GitHub: 'github',
  'GitHub Actions': 'github-actions',
  'VS Code': 'vscode',
  Playwright: 'playwright',
};

export interface ContributionDay {
  date: string;
  count: number;
  weekday: number;
}

export interface RangeMetrics {
  daysCount: number;
  startDate: string | null;
  endDate: string | null;
  contributions: number;
  activeDays: number;
  longestStreak: number;
  busiestDay: { date: string; count: number } | null;
}

export interface ContributionSnapshot {
  schemaVersion: number;
  login: string;
  source: string;
  fetchedAt: string;
  stale: boolean;
  staleReason?: string;
  tieRule: string;
  ranges: Record<'1Y' | '6M' | '90D', RangeMetrics>;
  days: ContributionDay[];
}

// Only opt-in review builds share the README preview. Pages still uses its own daily data.
const review = import.meta.env.MODE === 'review'
  ? Object.values(import.meta.glob('../../../assets/preview-*.json', {eager:true, import:'default'}))[0]
  : undefined;
export const snapshot = (review ?? rawSnapshot) as ContributionSnapshot;

export function levelForCount(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

export function formatShortDate(iso: string | null): string {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatFullDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
