import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDorkStorage } from '@/hooks/useDorkStorage';
import { nuqsOptions, searchParamsParsers, SerializedGroup } from '@/lib/searchParams';
import { DorkGroup, SavedDork } from '@/types/dork';
import { buildDorkString, COMMON_JOB_SITES, generateId } from '@/utils/dorkBuilder';
import { FileText, Link as LinkIcon, Plus, RotateCcw, Save } from 'lucide-react';
import { useQueryStates } from 'nuqs';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { DateRangeSlider } from './DateRangeSlider';
import { DorkPreview } from './DorkPreview';
import { DynamicValues } from './DynamicValues';
import { JobTitleInput } from './JobTitleInput';
import { KeywordGroup } from './KeywordGroup';
import { SalaryFilter } from './SalaryFilter';
import { SavedDorksList } from './SavedDorksList';
import { SaveDorkDialog } from './SaveDorkDialog';
import { SiteFilters } from './SiteFilters';

const createEmptyGroup = (): DorkGroup => ({
  id: generateId(),
  keywords: [],
  operator: 'OR',
});

const DEFAULT_DAYS_AGO = 7;

const serializeGroups = (groups: DorkGroup[]): SerializedGroup[] | null => {
  const filtered = groups.filter(g => g.keywords.length > 0);
  if (filtered.length === 0) return null;
  return filtered.map(g => ({ keywords: g.keywords, operator: g.operator }));
};

const deserializeGroups = (serialized: SerializedGroup[] | null): DorkGroup[] => {
  if (!serialized || serialized.length === 0) return [createEmptyGroup()];
  return serialized.map(g => ({ id: generateId(), keywords: g.keywords, operator: g.operator }));
};

export function DorkEditor() {
  const [urlState, setUrlState] = useQueryStates(searchParamsParsers, nuqsOptions);

  const groups = useMemo(() => deserializeGroups(urlState.groups), [urlState.groups]);
  const sites = useMemo(() => urlState.sites ?? [...COMMON_JOB_SITES], [urlState.sites]);
  const excludeSites = useMemo(() => urlState.exclude ?? [], [urlState.exclude]);
  const jobTitles = useMemo(() => urlState.titles ?? [], [urlState.titles]);
  const daysAgo = urlState.days;
  const hourlyRate = urlState.rate;
  const activeTab = urlState.tab;

  const setGroups = useCallback((updater: DorkGroup[] | ((prev: DorkGroup[]) => DorkGroup[])) => {
    const newGroups = typeof updater === 'function' ? updater(groups) : updater;
    setUrlState({ groups: serializeGroups(newGroups) });
  }, [groups, setUrlState]);

  const setSites = useCallback((newSites: string[]) => {
    const isDefault = JSON.stringify(newSites.sort()) === JSON.stringify([...COMMON_JOB_SITES].sort());
    setUrlState({ sites: isDefault ? null : newSites });
  }, [setUrlState]);

  const setExcludeSites = useCallback((newExclude: string[]) => {
    setUrlState({ exclude: newExclude.length > 0 ? newExclude : null });
  }, [setUrlState]);

  const setJobTitles = useCallback((newTitles: string[]) => {
    setUrlState({ titles: newTitles.length > 0 ? newTitles : null });
  }, [setUrlState]);

  const setDaysAgo = useCallback((newDays: number) => {
    setUrlState({ days: newDays });
  }, [setUrlState]);

  const setHourlyRate = useCallback((newRate: number | null) => {
    setUrlState({ rate: newRate });
  }, [setUrlState]);

  const setActiveTab = useCallback((tab: 'editor' | 'saved') => {
    setUrlState({ tab });
  }, [setUrlState]);

  const [currentDorkId, setCurrentDorkId] = useState<string | null>(null);
  const [currentDorkName, setCurrentDorkName] = useState('');
  const [currentDorkDescription, setCurrentDorkDescription] = useState('');
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [lastInsertedValue, setLastInsertedValue] = useState<string | null>(null);

  const { savedDorks, saveDork, deleteDork } = useDorkStorage();

  const dorkString = useMemo(() => {
    return buildDorkString({ groups, sites, excludeSites, jobTitles, daysAgo, hourlyRate });
  }, [groups, sites, excludeSites, jobTitles, daysAgo, hourlyRate]);

  const getFreshDorkString = useCallback(() => {
    return buildDorkString({ groups, sites, excludeSites, jobTitles, daysAgo, hourlyRate });
  }, [groups, sites, excludeSites, jobTitles, daysAgo, hourlyRate]);

  const updateGroup = (index: number, group: DorkGroup) => {
    setGroups(prev => prev.map((g, i) => (i === index ? group : g)));
  };

  const removeGroup = (index: number) => {
    if (groups.length > 1) {
      setGroups(prev => prev.filter((_, i) => i !== index));
    }
  };

  const addGroup = () => {
    setGroups(prev => [...prev, createEmptyGroup()]);
  };

  const handleReset = () => {
    setUrlState({
      groups: null,
      sites: null,
      exclude: null,
      titles: null,
      days: DEFAULT_DAYS_AGO,
      rate: null,
    });
    setCurrentDorkId(null);
    setCurrentDorkName('');
    setCurrentDorkDescription('');
    toast.success('Editor reset');
  };

  const handleSaveToUrl = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('URL copied! Share this link to restore your filters.');
  };

  const handleSave = (name: string, description: string) => {
    const dork: SavedDork = {
      id: currentDorkId || generateId(),
      name,
      description,
      groups,
      sites,
      excludeSites,
      jobTitles,
      daysAgo,
      hourlyRate,
      createdAt: currentDorkId ? savedDorks.find(d => d.id === currentDorkId)?.createdAt || new Date().toISOString() : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveDork(dork);
    setCurrentDorkId(dork.id);
    setCurrentDorkName(name);
    setCurrentDorkDescription(description);
    toast.success(currentDorkId ? 'Dork updated!' : 'Dork saved!');
  };

  const handleLoad = (dork: SavedDork) => {
    setGroups(dork.groups.length > 0 ? dork.groups : [createEmptyGroup()]);
    setSites(dork.sites);
    setExcludeSites(dork.excludeSites);
    setJobTitles(dork.jobTitles || []);
    setDaysAgo(dork.daysAgo || DEFAULT_DAYS_AGO);
    setHourlyRate(dork.hourlyRate ?? null);
    setCurrentDorkId(dork.id);
    setCurrentDorkName(dork.name);
    setCurrentDorkDescription(dork.description || '');
    setActiveTab('editor');
    toast.success(`Loaded "${dork.name}"`);
  };

  const handleDelete = (id: string) => {
    deleteDork(id);
    if (currentDorkId === id) {
      handleReset();
    }
    toast.success('Dork deleted');
  };

  const handleDynamicInsert = (value: string) => {
    setLastInsertedValue(value);
    navigator.clipboard.writeText(value);
    toast.success(`Copied "${value}" - paste it into a keyword field`);
  };

  useEffect(() => {
    if (lastInsertedValue) {
      const timer = setTimeout(() => setLastInsertedValue(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [lastInsertedValue]);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold text-foreground tracking-tight">
              <span className="text-primary">Dork</span> Editor
            </h1>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <RotateCcw className="w-4 h-4 mr-1.5" />
                Reset
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSaveToUrl}
              >
                <LinkIcon className="w-4 h-4 mr-1.5" />
                Copy Link
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() => setSaveDialogOpen(true)}
                className="glow-primary"
              >
                <Save className="w-4 h-4 mr-1.5" />
                {currentDorkId ? 'Update' : 'Save'}
              </Button>
            </div>
          </div>
          <p className="text-muted-foreground">
            Build powerful Google search queries visually
            {currentDorkName && (
              <span className="ml-2 text-primary">
                • Editing: <span className="font-medium">{currentDorkName}</span>
              </span>
            )}
          </p>
          <div className="mt-3">
            <Button variant="secondary" size="sm" asChild>
              <Link to="/reddit">
                Search Reddit Jobs →
              </Link>
            </Button>
          </div>
        </header>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'editor' | 'saved')} className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="editor" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Editor
            </TabsTrigger>
            <TabsTrigger value="saved" className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              Saved ({savedDorks.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="editor" className="space-y-6">
            {/* Preview */}
            <DorkPreview dorkString={dorkString} getFreshDorkString={getFreshDorkString} />

            {/* Job Title Input */}
            <JobTitleInput titles={jobTitles} onTitlesChange={setJobTitles} />

            {/* Date Range Slider */}
            <DateRangeSlider days={daysAgo} onDaysChange={setDaysAgo} />

            {/* Salary Filter */}
            <SalaryFilter hourlyRate={hourlyRate} onHourlyRateChange={setHourlyRate} />

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Left Column - Keywords */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Keyword Groups</h2>
                  <Button variant="secondary" size="sm" onClick={addGroup}>
                    <Plus className="w-4 h-4 mr-1.5" />
                    Add Group
                  </Button>
                </div>
                <div className="space-y-3">
                  {groups.map((group, index) => (
                    <KeywordGroup
                      key={group.id}
                      group={group}
                      onUpdate={(g) => updateGroup(index, g)}
                      onRemove={() => removeGroup(index)}
                      canRemove={groups.length > 1}
                    />
                  ))}
                </div>

                <DynamicValues onInsert={handleDynamicInsert} />
              </div>

              {/* Right Column - Sites */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Site Filters</h2>
                <SiteFilters
                  sites={sites}
                  excludeSites={excludeSites}
                  onSitesChange={setSites}
                  onExcludeSitesChange={setExcludeSites}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="saved">
            <SavedDorksList
              dorks={savedDorks}
              onLoad={handleLoad}
              onDelete={handleDelete}
            />
          </TabsContent>
        </Tabs>

        <SaveDorkDialog
          open={saveDialogOpen}
          onOpenChange={setSaveDialogOpen}
          onSave={handleSave}
          initialName={currentDorkName}
          initialDescription={currentDorkDescription}
          isEditing={!!currentDorkId}
        />
      </div>
    </div>
  );
}
