

export interface FilterDropdownOption {
  id: string;
  label: string;
}

export const reactionOptions: FilterDropdownOption[] = [
  { id: 'all', label: 'All Reaction' },
  { id: 'positive', label: 'Positive' },
  { id: 'negative', label: 'Negative' },
  { id: 'neutral', label: 'Neutral' },
];

export const featureOptions: FilterDropdownOption[] = [
  { id: 'all', label: 'All Features' },
  { id: 'earnings', label: 'Earnings' },
  { id: 'news', label: 'News' },
  { id: 'analyst', label: 'Analyst Reports' },
];

export const timeOptions: FilterDropdownOption[] = [
  { id: 'today', label: '1 Day' },
  { id: 'last-week', label: 'Last Week' },
  { id: 'last-month', label: 'Last Month' },
  { id: 'last-2-months', label: 'Last 2 Months' },
  { id: 'custom', label: 'Custom Range' },
];

