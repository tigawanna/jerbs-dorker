import { Calendar } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';

interface DateRangeSliderProps {
  days: number;
  onDaysChange: (days: number) => void;
}

const DAY_LABELS: Record<number, string> = {
  1: 'Today',
  2: '2 days',
  3: '3 days',
  7: '1 week',
  14: '2 weeks',
  21: '3 weeks',
  30: '1 month',
};

export function DateRangeSlider({ days, onDaysChange }: DateRangeSliderProps) {
  const getLabel = (value: number) => {
    if (value === 1) return 'Today';
    if (value <= 6) return `${value} days`;
    if (value === 7) return '1 week';
    if (value < 14) return `${value} days`;
    if (value === 14) return '2 weeks';
    if (value < 21) return `${value} days`;
    if (value === 21) return '3 weeks';
    if (value < 30) return `${value} days`;
    return '1 month';
  };

  return (
    <div className="section-card">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-4 h-4 text-accent" />
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Posted Within
        </h3>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1">
          <Slider
            value={[days]}
            onValueChange={([value]) => onDaysChange(value)}
            min={1}
            max={30}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            <span>Today</span>
            <span>1 week</span>
            <span>2 weeks</span>
            <span>1 month</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={1}
            max={30}
            value={days}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              if (val >= 1 && val <= 30) {
                onDaysChange(val);
              }
            }}
            className="editor-input w-16 text-center"
          />
          <span className="text-sm text-muted-foreground">days</span>
        </div>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">
        Filter: <code className="text-accent font-mono">after:{getDateString(days)}</code>
      </p>
    </div>
  );
}

function getDateString(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
}
