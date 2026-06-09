export type AlphaScoreItem = {
  label: string;
  strength: string;
  score: number;
  tone: 'green' | 'blue' | 'red';
};

export const alphaIntelligenceScore = 84;

export const alphaScoreItems: AlphaScoreItem[] = [
  {
    label: 'Technical Score (Consistency)',
    strength: 'STRONG',
    score: 78,
    tone: 'green',
  },
  {
    label: 'Sentiment Score (General)',
    strength: 'STRONG',
    score: 78,
    tone: 'green',
  },
  {
    label: 'Sentiment Score (Institutional)',
    strength: 'Moderate',
    score: 78,
    tone: 'blue',
  },
  {
    label: 'Attention Score (Velocity)',
    strength: 'Critical',
    score: 78,
    tone: 'red',
  },
  {
    label: 'Historical Ev (Sustainability)',
    strength: 'STRONG',
    score: 78,
    tone: 'green',
  },
  {
    label: 'News Score',
    strength: 'Moderate',
    score: 78,
    tone: 'blue',
  },
  {
    label: 'Event Score',
    strength: 'STRONG',
    score: 78,
    tone: 'green',
  },
  {
    label: 'Macro Score',
    strength: 'Moderate',
    score: 78,
    tone: 'blue',
  },
];

export const alphaSummary = {
  title: 'VERY HIGH ALPHA',
  description:
    'Strong multi-factor alignment. High probability setup with institutional-grade edge. Multiple confirmation signals across technical, sentiment, and even domains.',
};
