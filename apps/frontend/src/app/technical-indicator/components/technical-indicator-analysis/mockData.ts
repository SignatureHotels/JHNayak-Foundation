export type TechnicalIndicatorAnalysisRow = {
  metric: string;
  value: string;
  interpretation: string;
  status: string;
};

export const technicalIndicatorAnalysisRows: TechnicalIndicatorAnalysisRow[] = [
  {
    metric: 'RSI (14)',
    value: '62.4',
    interpretation: 'Approaching overbought',
    status: 'Neutral',
  },
  {
    metric: 'MACD (12, 26, 09)',
    value: '1.24',
    interpretation: 'Bullish Crossover',
    status: 'Neutral',
  },
  {
    metric: 'ADX (14)',
    value: '23.7',
    interpretation: 'Strong trend momentum',
    status: 'Neutral',
  },
  {
    metric: 'ATR (14)',
    value: '3.87',
    interpretation: 'Above-average volatility',
    status: 'Neutral',
  },
  {
    metric: 'Volume Ratio',
    value: '1.4x',
    interpretation: 'Strong accumulation',
    status: 'Neutral',
  },
  {
    metric: 'SMA 20',
    value: '$174.5',
    interpretation: 'Golden cross potential',
    status: 'Neutral',
  },
  {
    metric: 'SMA 50',
    value: '$174.5',
    interpretation: 'Strong support',
    status: 'Neutral',
  },
  {
    metric: 'SMA 200',
    value: '$174.5',
    interpretation: 'Approaching overbought',
    status: 'Neutral',
  },
  {
    metric: 'Bollinger',
    value: '0.78',
    interpretation: 'Compression pending',
    status: 'Neutral',
  },
  {
    metric: 'Stochastic',
    value: '74.2',
    interpretation: 'Expansion imminent',
    status: 'Neutral',
  },
];
