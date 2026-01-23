import { useState } from 'react';
import { X, Plus, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DorkGroup } from '@/types/dork';
import { cn } from '@/lib/utils';

interface KeywordGroupProps {
  group: DorkGroup;
  onUpdate: (group: DorkGroup) => void;
  onRemove: () => void;
  canRemove: boolean;
}

export function KeywordGroup({ group, onUpdate, onRemove, canRemove }: KeywordGroupProps) {
  const [inputValue, setInputValue] = useState('');

  const addKeyword = () => {
    if (inputValue.trim()) {
      onUpdate({
        ...group,
        keywords: [...group.keywords, inputValue.trim()],
      });
      setInputValue('');
    }
  };

  const removeKeyword = (index: number) => {
    onUpdate({
      ...group,
      keywords: group.keywords.filter((_, i) => i !== index),
    });
  };

  const toggleOperator = () => {
    onUpdate({
      ...group,
      operator: group.operator === 'AND' ? 'OR' : 'AND',
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addKeyword();
    }
  };

  return (
    <div className="section-card group relative">
      <div className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-50 cursor-grab">
        <GripVertical className="w-4 h-4" />
      </div>

      <div className="flex items-center justify-between mb-3 pl-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-muted-foreground">Group joined by</span>
          <button
            onClick={toggleOperator}
            className={cn(
              "px-3 py-1 rounded-md text-sm font-bold transition-all",
              group.operator === 'AND'
                ? "bg-primary/20 text-primary hover:bg-primary/30"
                : "bg-accent/20 text-accent hover:bg-accent/30"
            )}
          >
            {group.operator}
          </button>
        </div>
        {canRemove && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-3 pl-4 min-h-[36px]">
        {group.keywords.map((keyword, index) => (
          <span
            key={index}
            className={cn(
              "tag-pill",
              group.operator === 'AND'
                ? "bg-primary/15 text-primary border border-primary/30"
                : "bg-accent/15 text-accent border border-accent/30"
            )}
          >
            {keyword.includes(' ') ? `"${keyword}"` : keyword}
            <button
              onClick={() => removeKeyword(index)}
              className="hover:opacity-70 ml-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>

      <div className="flex gap-2 pl-4">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add keyword or phrase..."
          className="editor-input flex-1"
        />
        <Button
          onClick={addKeyword}
          disabled={!inputValue.trim()}
          size="sm"
          className="h-10"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
