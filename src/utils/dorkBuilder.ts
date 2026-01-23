import { DorkGroup } from '@/types/dork';

export function buildDorkString(groups: DorkGroup[], sites: string[], excludeSites: string[]): string {
  const parts: string[] = [];

  // Build keyword groups
  groups.forEach((group, index) => {
    if (group.keywords.length === 0) return;

    const keywordPart = group.keywords
      .map(k => k.includes(' ') ? `"${k}"` : k)
      .join(` ${group.operator} `);

    if (group.keywords.length > 1) {
      parts.push(`(${keywordPart})`);
    } else if (group.keywords.length === 1) {
      parts.push(keywordPart);
    }

    if (index < groups.length - 1 && groups[index + 1].keywords.length > 0) {
      parts.push('AND');
    }
  });

  // Build site filters
  if (sites.length > 0) {
    const sitePart = sites.map(s => `site:${s}`).join(' OR ');
    if (sites.length > 1) {
      parts.push(`(${sitePart})`);
    } else {
      parts.push(sitePart);
    }
  }

  // Build exclude sites
  excludeSites.forEach(site => {
    parts.push(`-site:${site}`);
  });

  return parts.filter(Boolean).join(' ');
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getDynamicValues() {
  return [
    {
      id: 'current-date',
      label: 'Current Date',
      getValue: () => new Date().toISOString().split('T')[0],
      icon: '📅',
    },
    {
      id: 'current-year',
      label: 'Current Year',
      getValue: () => new Date().getFullYear().toString(),
      icon: '📆',
    },
    {
      id: 'current-month',
      label: 'Current Month',
      getValue: () => new Date().toLocaleString('default', { month: 'long' }),
      icon: '🗓️',
    },
    {
      id: 'timestamp',
      label: 'Timestamp',
      getValue: () => Date.now().toString(),
      icon: '⏱️',
    },
  ];
}

export const COMMON_JOB_SITES = [
  'linkedin.com/jobs',
  'indeed.com',
  'glassdoor.com',
  'lever.co',
  'greenhouse.io',
  'workable.com',
  'job-boards.greenhouse.io',
  'dynamitejobs.com',
  'wellfound.com',
  'weworkremotely.com',
  'remoteok.com',
  'remotive.com',
  'nodesk.co',
  'crossover.com',
  'remote4africa.com',
  'inclusivelyremote.com',
];
