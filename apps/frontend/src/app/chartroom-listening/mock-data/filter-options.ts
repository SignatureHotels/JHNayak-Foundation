import { COMPONENT_LABELS } from '../utils/constants';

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
  { id: 'today', label: COMPONENT_LABELS.TODAY },
  { id: 'last-week', label: 'Last Week' },
  { id: 'last-month', label: 'Last Month' },
  { id: 'last-3-months', label: 'Last 3 Months' },
  { id: 'last-6-months', label: 'Last 6 Months' },
];

