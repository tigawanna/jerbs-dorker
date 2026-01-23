import { useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DorkGroup } from '@/types/dork';
import { generateId } from '@/utils/dorkBuilder';

interface DorkState {
  groups: DorkGroup[];
  sites: string[];
  excludeSites: string[];
  jobTitles: string[];
  daysAgo: number;
  hourlyRate: number | null;
}

export function useUrlState(
  state: DorkState,
  setState: (state: DorkState) => void,
  defaultSites: string[],
  defaultDaysAgo: number
) {
  const [searchParams, setSearchParams] = useSearchParams();

  // Serialize state to URL params
  const syncToUrl = useCallback(() => {
    const params = new URLSearchParams();

    // Serialize groups as JSON
    if (state.groups.length > 0 && state.groups.some(g => g.keywords.length > 0)) {
      params.set('groups', JSON.stringify(state.groups.map(g => ({
        keywords: g.keywords,
        operator: g.operator
      }))));
    }

    // Sites (only if different from default)
    if (JSON.stringify(state.sites.sort()) !== JSON.stringify(defaultSites.sort())) {
      params.set('sites', state.sites.join(','));
    }

    // Exclude sites
    if (state.excludeSites.length > 0) {
      params.set('exclude', state.excludeSites.join(','));
    }

    // Job titles
    if (state.jobTitles.length > 0) {
      params.set('titles', state.jobTitles.join('|'));
    }

    // Days ago (only if different from default)
    if (state.daysAgo !== defaultDaysAgo) {
      params.set('days', state.daysAgo.toString());
    }

    // Hourly rate
    if (state.hourlyRate !== null) {
      params.set('rate', state.hourlyRate.toString());
    }

    setSearchParams(params, { replace: true });
  }, [state, setSearchParams, defaultSites, defaultDaysAgo]);

  // Parse URL params on mount
  const loadFromUrl = useCallback((): DorkState | null => {
    const groupsParam = searchParams.get('groups');
    const sitesParam = searchParams.get('sites');
    const excludeParam = searchParams.get('exclude');
    const titlesParam = searchParams.get('titles');
    const daysParam = searchParams.get('days');
    const rateParam = searchParams.get('rate');

    // Check if there are any params
    if (!groupsParam && !sitesParam && !excludeParam && !titlesParam && !daysParam && !rateParam) {
      return null;
    }

    let groups: DorkGroup[] = [{ id: generateId(), keywords: [], operator: 'OR' }];
    if (groupsParam) {
      try {
        const parsed = JSON.parse(groupsParam);
        groups = parsed.map((g: { keywords: string[]; operator: 'AND' | 'OR' }) => ({
          id: generateId(),
          keywords: g.keywords,
          operator: g.operator
        }));
      } catch {
        // Keep default
      }
    }

    return {
      groups,
      sites: sitesParam ? sitesParam.split(',').filter(Boolean) : defaultSites,
      excludeSites: excludeParam ? excludeParam.split(',').filter(Boolean) : [],
      jobTitles: titlesParam ? titlesParam.split('|').filter(Boolean) : [],
      daysAgo: daysParam ? parseInt(daysParam, 10) : defaultDaysAgo,
      hourlyRate: rateParam ? parseFloat(rateParam) : null,
    };
  }, [searchParams, defaultSites, defaultDaysAgo]);

  return { syncToUrl, loadFromUrl };
}
