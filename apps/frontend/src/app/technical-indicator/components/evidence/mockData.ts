import {
  mdiChartLineVariant,
  mdiEyeOutline,
  mdiMessageOutline,
  mdiNewspaperVariantMultipleOutline,
  mdiNewspaperVariantOutline,
} from '@mdi/js';

export type EvidenceCardData = {
  title: string;
  icon: string;
  rows: {
    label: string;
    value: string;
  }[];
};

export const evidenceCards: EvidenceCardData[] = [
  
  {
    title: 'Sentiment Evidence',
    icon: mdiMessageOutline,
    rows: [
      { label: 'Score', value: '$275.5 B' },
      { label: 'Mention', value: '$275.5 B' },
      { label: 'Trending', value: '4.98' },
      { label: 'Theme', value: '20' },
    ],
  },
  {
    title: 'fundamental Evidence',
    icon: mdiEyeOutline,
    rows: [
      { label: 'Similar Event', value: 'High' },
      { label: 'Success Rate', value: '67%' },
      { label: 'Avg. Return', value: '13.4%' },
      { label: 'Daily Avg: 25 7x Top', value: '14 Days' },
    ],
  },
  {
    title: 'News Evidence',
    icon: mdiNewspaperVariantOutline,
    rows: [
      { label: 'Score', value: '$275.5 B' },
      { label: 'Article', value: '$275.5 B' },
      { label: 'News', value: '$275.5 B' },
      { label: 'Bullish Tone', value: '31.17%' },
    ],
  },
  {
    title: 'Event Evidence',
    icon: mdiNewspaperVariantMultipleOutline,
    rows: [
      { label: 'Score', value: '$275.5 B' },
      { label: 'Earning', value: '$275.5 B' },
      { label: 'Dates', value: '$275.5 B' },
      { label: 'Inspect', value: '31.17%' },
    ],
  },
  {
    title: 'Technical Evidence',
    icon: mdiChartLineVariant,
    rows: [
      { label: 'Score', value: '82/100' },
      { label: 'Signal', value: 'Bullish' },
      { label: 'MACD', value: 'Bullish Cross' },
      { label: 'Volume', value: '1.3% Avg.' },
    ],
  },
];
