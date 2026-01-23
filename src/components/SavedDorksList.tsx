import { SavedDork } from '@/types/dork';
import { Button } from '@/components/ui/button';
import { Trash2, Edit3, Clock, FolderOpen } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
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

interface SavedDorksListProps {
  dorks: SavedDork[];
  onLoad: (dork: SavedDork) => void;
  onDelete: (id: string) => void;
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
    <div className="space-y-2">
      {dorks.map(dork => (
        <div
          key={dork.id}
          className="section-card hover:border-primary/30 transition-colors group"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-foreground truncate">{dork.name}</h4>
              {dork.description && (
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {dork.description}
                </p>
              )}
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground/70">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDistanceToNow(new Date(dork.updatedAt), { addSuffix: true })}
                </span>
                <span>{dork.groups.reduce((acc, g) => acc + g.keywords.length, 0)} keywords</span>
                <span>{dork.sites.length} sites</span>
              </div>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onLoad(dork)}
                className="h-8 w-8 p-0"
              >
                <Edit3 className="w-4 h-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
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
                      onClick={() => onDelete(dork.id)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
