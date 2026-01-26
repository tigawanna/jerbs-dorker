import { useState, useMemo } from 'react';
import { X, Plus, Globe, ChevronDown, Search, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { COMMON_JOB_SITES } from '@/utils/dorkBuilder';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface SiteFiltersProps {
  sites: string[];
  excludeSites: string[];
  onSitesChange: (sites: string[]) => void;
  onExcludeSitesChange: (sites: string[]) => void;
}

export function SiteFilters({ sites, excludeSites, onSitesChange, onExcludeSitesChange }: SiteFiltersProps) {
  const [siteInput, setSiteInput] = useState('');
  const [excludeInput, setExcludeInput] = useState('');
  const [filterQuery, setFilterQuery] = useState('');

  const filteredSites = useMemo(() => {
    if (!filterQuery.trim()) return sites;
    const query = filterQuery.toLowerCase();
    return sites.filter(site => site.toLowerCase().includes(query));
  }, [sites, filterQuery]);

  const nonMatchingSites = useMemo(() => {
    if (!filterQuery.trim()) return [];
    const query = filterQuery.toLowerCase();
    return sites.filter(site => !site.toLowerCase().includes(query));
  }, [sites, filterQuery]);

  const keepOnlyMatching = () => {
    onSitesChange(filteredSites);
    setFilterQuery('');
  };

  const addSite = () => {
    if (siteInput.trim() && !sites.includes(siteInput.trim())) {
      onSitesChange([...sites, siteInput.trim()]);
      setSiteInput('');
    }
  };

  const addExcludeSite = () => {
    if (excludeInput.trim() && !excludeSites.includes(excludeInput.trim())) {
      onExcludeSitesChange([...excludeSites, excludeInput.trim()]);
      setExcludeInput('');
    }
  };

  const addFromPreset = (site: string) => {
    if (!sites.includes(site)) {
      onSitesChange([...sites, site]);
    }
  };

  const removeSite = (site: string) => {
    onSitesChange(sites.filter(s => s !== site));
  };

  const removeExcludeSite = (site: string) => {
    onExcludeSitesChange(excludeSites.filter(s => s !== site));
  };

  return (
    <div className="space-y-4">
      {/* Include Sites */}
      <div className="section-card">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-operator-site" />
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Search Within Sites
            </h3>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 text-muted-foreground hover:text-foreground">
                Quick Add <ChevronDown className="w-3 h-3 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-64 overflow-y-auto scrollbar-thin">
              {COMMON_JOB_SITES.map(site => (
                <DropdownMenuItem
                  key={site}
                  onClick={() => addFromPreset(site)}
                  disabled={sites.includes(site)}
                  className="font-mono text-xs"
                >
                  {site}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter sites..."
            className="pl-9 h-9 text-sm"
          />
          {filterQuery && filteredSites.length > 0 && nonMatchingSites.length > 0 && (
            <Button
              size="sm"
              variant="secondary"
              onClick={keepOnlyMatching}
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 text-xs"
            >
              <Filter className="w-3 h-3 mr-1" />
              Keep {filteredSites.length} matching
            </Button>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-3 min-h-[36px]">
          {filteredSites.map(site => (
            <span
              key={site}
              className="tag-pill bg-operator-site/15 text-operator-site border border-operator-site/30"
            >
              site:{site}
              <button onClick={() => removeSite(site)} className="hover:opacity-70 ml-0.5">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          {filterQuery && nonMatchingSites.length > 0 && (
            <span className="text-xs text-muted-foreground self-center">
              +{nonMatchingSites.length} hidden
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <Input
            value={siteInput}
            onChange={(e) => setSiteInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSite())}
            placeholder="example.com"
            className="editor-input flex-1"
          />
          <Button onClick={addSite} disabled={!siteInput.trim()} size="sm" className="h-10">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Exclude Sites */}
      <div className="section-card border-destructive/30">
        <div className="flex items-center gap-2 mb-3">
          <Globe className="w-4 h-4 text-operator-not" />
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Exclude Sites
          </h3>
        </div>

        <div className="flex flex-wrap gap-2 mb-3 min-h-[36px]">
          {excludeSites.map(site => (
            <span
              key={site}
              className="tag-pill bg-operator-not/15 text-operator-not border border-operator-not/30"
            >
              -site:{site}
              <button onClick={() => removeExcludeSite(site)} className="hover:opacity-70 ml-0.5">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex gap-2">
          <Input
            value={excludeInput}
            onChange={(e) => setExcludeInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addExcludeSite())}
            placeholder="unwanted-site.com"
            className="editor-input flex-1"
          />
          <Button onClick={addExcludeSite} disabled={!excludeInput.trim()} size="sm" variant="secondary" className="h-10">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
