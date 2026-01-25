import { useMemo } from 'react';
import { Copy, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface DorkPreviewProps {
  dorkString: string;
  getFreshDorkString?: () => string;
}

export function DorkPreview({ dorkString, getFreshDorkString }: DorkPreviewProps) {
  const highlightedDork = useMemo(() => {
    if (!dorkString) return <span className="text-muted-foreground italic">Your dork will appear here...</span>;

    const parts = dorkString.split(/(\bAND\b|\bOR\b|site:\S+|-site:\S+|"[^"]+"|after:\S+|[()])/g);

    return parts.map((part, index) => {
      if (part === 'AND') {
        return <span key={index} className="operator-and">{part}</span>;
      }
      if (part === 'OR') {
        return <span key={index} className="operator-or">{part}</span>;
      }
      if (part.startsWith('site:')) {
        return <span key={index} className="operator-site">{part}</span>;
      }
      if (part.startsWith('-site:')) {
        return <span key={index} className="operator-not">{part}</span>;
      }
      if (part.startsWith('"') && part.endsWith('"')) {
        return <span key={index} className="operator-quote">{part}</span>;
      }
      if (part.startsWith('after:')) {
        return <span key={index} className="text-green-500 font-medium">{part}</span>;
      }
      if (part === '(' || part === ')') {
        return <span key={index} className="operator-paren">{part}</span>;
      }
      return <span key={index}>{part}</span>;
    });
  }, [dorkString]);

  const handleCopy = async () => {
    const freshDork = getFreshDorkString ? getFreshDorkString() : dorkString;
    await navigator.clipboard.writeText(freshDork);
    toast.success('Copied to clipboard (with fresh date)!');
  };

  const handleSearch = () => {
    const freshDork = getFreshDorkString ? getFreshDorkString() : dorkString;
    const url = `https://www.google.com/search?q=${encodeURIComponent(freshDork)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Preview
        </h3>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            disabled={!dorkString}
            className="h-8 px-3 text-muted-foreground hover:text-foreground"
          >
            <Copy className="w-4 h-4 mr-1.5" />
            Copy
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={handleSearch}
            disabled={!dorkString}
            className="h-8 px-3"
          >
            <ExternalLink className="w-4 h-4 mr-1.5" />
            Search
          </Button>
        </div>
      </div>
      <div className="bg-background/50 rounded-md p-4 border border-border/50 min-h-[80px] dork-preview break-all">
        {highlightedDork}
      </div>
      <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
        <span><span className="operator-and font-semibold">AND</span> - all terms required</span>
        <span><span className="operator-or font-semibold">OR</span> - any term matches</span>
        <span><span className="operator-site">site:</span> - search within domain</span>
        <span><span className="operator-quote">"quotes"</span> - exact phrase</span>
      </div>
    </div>
  );
}
