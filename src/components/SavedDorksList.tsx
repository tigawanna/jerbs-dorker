import { useState } from 'react';
import { SavedDork } from '@/types/dork';
import { buildDorkString, COMMON_JOB_SITES } from '@/utils/dorkBuilder';
import { Button } from '@/components/ui/button';
import { Trash2, Edit3, Clock, FolderOpen, Copy, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface SavedDorksListProps {
  dorks: SavedDork[];
  onLoad: (dork: SavedDork) => void;
  onDelete: (id: string) => void;
}

function DorkCard({ dork, onLoad, onDelete }: { dork: SavedDork; onLoad: () => void; onDelete: () => void }) {
  const [sitesOpen, setSitesOpen] = useState(false);

  const getFreshDorkString = () => {
    return buildDorkString({
      groups: dork.groups,
      sites: dork.sites,
      excludeSites: dork.excludeSites,
      jobTitles: dork.jobTitles,
      daysAgo: dork.daysAgo,
      hourlyRate: dork.hourlyRate,
    });
  };

  const dorkWithoutSites = buildDorkString({
    groups: dork.groups,
    sites: [],
    excludeSites: dork.excludeSites,
    jobTitles: dork.jobTitles,
    daysAgo: dork.daysAgo,
    hourlyRate: dork.hourlyRate,
  });

  const isDefaultSites = JSON.stringify([...dork.sites].sort()) === JSON.stringify([...COMMON_JOB_SITES].sort());
  const sitesLabel = isDefaultSites ? `${dork.sites.length} sites (default)` : `${dork.sites.length} sites (custom)`;

  const handleCopy = async () => {
    const freshDork = getFreshDorkString();
    await navigator.clipboard.writeText(freshDork);
    toast.success('Copied to clipboard (with fresh date)!');
  };

  const handleSearch = () => {
    const freshDork = getFreshDorkString();
    const url = `https://www.google.com/search?q=${encodeURIComponent(freshDork)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="section-card hover:border-primary/30 transition-colors group">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-foreground">{dork.name}</h4>
          {dork.description && (
            <p className="text-xs text-muted-foreground mt-0.5">
              {dork.description}
            </p>
          )}
        </div>
        <div className="flex gap-1 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-8 w-8 p-0"
            title="Copy dork"
          >
            <Copy className="w-4 h-4" />
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={handleSearch}
            className="h-8 w-8 p-0"
            title="Search Google"
          >
            <ExternalLink className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onLoad}
            className="h-8 w-8 p-0"
            title="Edit"
          >
            <Edit3 className="w-4 h-4" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete "{dork.name}"?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your saved dork.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={onDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="mt-3 p-3 bg-background/50 rounded border border-border/50">
        <p className="text-sm font-mono text-foreground/90 break-all whitespace-pre-wrap">
          {dorkWithoutSites || <span className="italic text-muted-foreground/50">No keywords or filters</span>}
        </p>

        {dork.sites.length > 0 && (
          <Collapsible open={sitesOpen} onOpenChange={setSitesOpen} className="mt-2">
            <CollapsibleTrigger asChild>
              <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                {sitesOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                {sitesLabel}
              </button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <p className="text-xs font-mono text-muted-foreground/70 break-all">
                {dork.sites.map(s => `site:${s}`).join(' OR ')}
              </p>
            </CollapsibleContent>
          </Collapsible>
        )}
      </div>

      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground/70">
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {formatDistanceToNow(new Date(dork.updatedAt), { addSuffix: true })}
        </span>
        <span>{dork.groups.reduce((acc, g) => acc + g.keywords.length, 0)} keywords</span>
        {dork.jobTitles && dork.jobTitles.length > 0 && (
          <span>{dork.jobTitles.length} job titles</span>
        )}
        {dork.daysAgo && <span>{dork.daysAgo}d filter</span>}
      </div>
    </div>
  );
}

export function SavedDorksList({ dorks, onLoad, onDelete }: SavedDorksListProps) {
  if (dorks.length === 0) {
    return (
      <div className="section-card text-center py-8">
        <FolderOpen className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
        <p className="text-muted-foreground">No saved dorks yet</p>
        <p className="text-xs text-muted-foreground/70 mt-1">
          Create and save your first dork to see it here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {dorks.map(dork => (
        <DorkCard
          key={dork.id}
          dork={dork}
          onLoad={() => onLoad(dork)}
          onDelete={() => onDelete(dork.id)}
        />
      ))}
    </div>
  );
}
