export interface DorkGroup {
  id: string;
  keywords: string[];
  operator: 'AND' | 'OR';
}

export type SerializedGroup = Omit<DorkGroup, 'id'>;

export interface SavedDork {
  id: string;
  name: string;
  description?: string;
  groups: DorkGroup[];
  sites: string[];
  excludeSites: string[];
  jobTitles: string[];
  daysAgo: number;
  hourlyRate: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface DynamicValue {
  id: string;
  label: string;
  getValue: () => string;
  icon: string;
}
