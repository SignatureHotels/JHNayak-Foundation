export type CompositeSignalCardData = {
  title: string;
  status: string;
  confidence: number;
  rows: {
    label: string;
    value: string;
  }[];
  evidence: string[];
  interpretation: string;
};

const defaultEvidence = [
  'Positive earnings surprise',
  'Analyst upgrades trending',
  'Social sentiment strongly positive',
  'Gap-up confirmed by volume',
];

export const compositeSignalCards: CompositeSignalCardData[] = Array.from(
  { length: 4 },
  () => ({
    title: 'News Catalyst + Technical',
    status: 'Bullish',
    confidence: 93,
    rows: [
      { label: 'Change', value: '+14%' },
      { label: 'Sentiment', value: 'Positive' },
      { label: 'News', value: '✓' },
      { label: 'Events', value: '✓' },
    ],
    evidence: defaultEvidence,
    interpretation:
      'Fundamental catalyst aligning with technical setup. Attention velocity spiking.',
  })
);
