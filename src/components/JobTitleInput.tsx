import { useState } from 'react';
import { X, Plus, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface JobTitleInputProps {
  titles: string[];
  onTitlesChange: (titles: string[]) => void;
}

export function JobTitleInput({ titles, onTitlesChange }: JobTitleInputProps) {
  const [inputValue, setInputValue] = useState('');

  const addTitle = () => {
    if (inputValue.trim() && !titles.includes(inputValue.trim())) {
      onTitlesChange([...titles, inputValue.trim()]);
      setInputValue('');
    }
  };

  const removeTitle = (title: string) => {
    onTitlesChange(titles.filter(t => t !== title));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTitle();
    }
  };

  return (
    <div className="section-card">
      <div className="flex items-center gap-2 mb-3">
        <Briefcase className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Job Titles / Roles
        </h3>
        <span className="text-xs text-muted-foreground/70 ml-auto">
          (OR separated)
        </span>
      </div>

      <div className="flex flex-wrap gap-2 mb-3 min-h-[36px]">
        {titles.map((title, index) => (
          <span
            key={index}
            className="tag-pill bg-primary/15 text-primary border border-primary/30"
          >
            {title.includes(' ') ? `"${title}"` : title}
            <button
              onClick={() => removeTitle(title)}
              className="hover:opacity-70 ml-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="e.g., Frontend Developer, React Engineer..."
          className="editor-input flex-1"
        />
        <Button
          onClick={addTitle}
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
