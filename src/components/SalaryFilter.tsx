import { DollarSign } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

interface SalaryFilterProps {
  hourlyRate: number | null;
  onHourlyRateChange: (rate: number | null) => void;
}

export function SalaryFilter({ hourlyRate, onHourlyRateChange }: SalaryFilterProps) {
  const monthlyRate = hourlyRate ? Math.round(hourlyRate * 40 * 4) : null;
  const yearlyRate = hourlyRate ? Math.round(hourlyRate * 40 * 52) : null;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <Card className="border-border/50 bg-card/50">
      <CardContent className="pt-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-primary" />
            <Label className="text-sm font-medium">Salary Filter</Label>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <Label className="text-xs text-muted-foreground mb-1.5 block">
                Hourly Rate (USD)
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  $
                </span>
                <Input
                  type="number"
                  placeholder="50"
                  value={hourlyRate ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    onHourlyRateChange(val ? parseFloat(val) : null);
                  }}
                  className="pl-7 bg-background/50"
                  min={0}
                />
              </div>
            </div>
          </div>

          {hourlyRate && (
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-background/30 rounded-md p-2.5 border border-border/30">
                <div className="text-xs text-muted-foreground">Monthly (160hrs)</div>
                <div className="text-sm font-medium text-primary">
                  {formatCurrency(monthlyRate!)}
                </div>
              </div>
              <div className="bg-background/30 rounded-md p-2.5 border border-border/30">
                <div className="text-xs text-muted-foreground">Yearly (2080hrs)</div>
                <div className="text-sm font-medium text-primary">
                  {formatCurrency(yearlyRate!)}
                </div>
              </div>
            </div>
          )}

          {hourlyRate && (
            <p className="text-xs text-muted-foreground">
              Adds salary keywords: ${hourlyRate}/hr, {formatCurrency(monthlyRate!)}/mo, {formatCurrency(yearlyRate!)}/yr
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
