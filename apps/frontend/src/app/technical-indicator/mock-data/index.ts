export type IndicatorCardTone = 'positive' | 'info' | 'danger';

export type IndicatorScoreCard = {
  title: string;
  score: number;
  label: string;
  tone: IndicatorCardTone;
};

export type IndicatorRecommendationCard = {
  title: string;
  action: string;
  confidence: number;
};

export type AiTechnicalOutlookMockData = {
  title: string;
  confidence: number;
  biasTitle: string;
  biasDescription: string;
  keyDrivers: string[];
  riskVectors: string[];
  recommendedAction: {
    action: string;
    description: string;
  };
};

export const indicatorScoreCards: IndicatorScoreCard[] = [
  {
    title: 'Alpha Score',
    score: 84,
    label: 'Strong Buy',
    tone: 'positive',
  },
  {
    title: 'Technical',
    score: 82,
    label: 'Bullish',
    tone: 'info',
  },
  {
    title: 'Sentiment',
    score: 74,
    label: 'Positive',
    tone: 'positive',
  },
  {
    title: 'Historical EV',
    score: 91,
    label: 'Very High',
    tone: 'danger',
  },
  {
    title: 'News',
    score: 68,
    label: 'Positive',
    tone: 'positive',
  },
  {
    title: 'Events',
    score: 80,
    label: 'Bullish',
    tone: 'info',
  },
];

export const indicatorRecommendationCard: IndicatorRecommendationCard = {
  title: 'Argus Recommendation',
  action: 'BUY',
  confidence: 88,
};

export const aiTechnicalOutlookMockData: AiTechnicalOutlookMockData = {
  title: 'AI Technical Outlook',
  confidence: 84,
  biasTitle: 'Technical Bias',
  biasDescription:
    'Strong bullish momentum with MACD golden cross confirmation. Price trading above all key moving averages.',
  keyDrivers: [
    'RSI at 62 indicating sustained strength',
    'Volume 42% above 20-day average',
    'Bollinger Band breakout confirmed',
  ],
  riskVectors: [
    'Approaching overbought territory',
    'Minor resistance at $180',
  ],
  recommendedAction: {
    action: 'BUY',
    description: 'with stop-loss at $172.50. Target: $185.00',
  },
};
