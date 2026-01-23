import { getDynamicValues } from '@/utils/dorkBuilder';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';

interface DynamicValuesProps {
  onInsert: (value: string) => void;
}

export function DynamicValues({ onInsert }: DynamicValuesProps) {
  const values = getDynamicValues();

  return (
    <div className="section-card">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-accent" />
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Dynamic Values
        </h3>
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        Click to copy a dynamic value, then paste it into a keyword field
      </p>
      <div className="flex flex-wrap gap-2">
        {values.map(val => (
          <Button
            key={val.id}
            variant="secondary"
            size="sm"
            onClick={() => onInsert(val.getValue())}
            className="h-8 text-xs"
          >
            <span className="mr-1.5">{val.icon}</span>
            {val.label}
            <span className="ml-2 text-muted-foreground font-mono">
              {val.getValue()}
            </span>
          </Button>
        ))}
      </div>
    </div>
  );
}
