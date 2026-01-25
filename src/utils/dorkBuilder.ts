import { DorkGroup } from '@/types/dork';

export interface BuildDorkOptions {
  groups: DorkGroup[];
  sites: string[];
  excludeSites: string[];
  jobTitles?: string[];
  daysAgo?: number;
  hourlyRate?: number | null;
}

export function buildDorkString(options: BuildDorkOptions): string {
  const { groups, sites, excludeSites, jobTitles = [], daysAgo, hourlyRate } = options;
  const parts: string[] = [];

  // Build job titles (OR separated)
  if (jobTitles.length > 0) {
    const titlePart = jobTitles
      .map(t => t.includes(' ') ? `"${t}"` : t)
      .join(' OR ');
    if (jobTitles.length > 1) {
      parts.push(`(${titlePart})`);
    } else {
      parts.push(titlePart);
    }
  }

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

  // Add date filter
  if (daysAgo) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const dateStr = date.toISOString().split('T')[0];
    parts.push(`after:${dateStr}`);
  }

  // Add salary filter
  if (hourlyRate && hourlyRate > 0) {
    const monthlyRate = Math.round(hourlyRate * 40 * 4);
    const yearlyRate = Math.round(hourlyRate * 40 * 52);
    const formatK = (n: number) => n >= 1000 ? `${Math.round(n / 1000)}k` : n.toString();
    
    const salaryTerms = [
      `"$${hourlyRate}/hour"`,
      `"$${hourlyRate}/hr"`,
      `"$${monthlyRate}/month"`,
      `"$${formatK(monthlyRate)}/mo"`,
      `"$${yearlyRate}"`,
      `"$${formatK(yearlyRate)}"`,
    ];
    parts.push(`(${salaryTerms.join(' OR ')})`);
  }

  return parts.filter(Boolean).join(' AND ');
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
  'reddit.com',
  'twitter.com',
  'x.com',
];
