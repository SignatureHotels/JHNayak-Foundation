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

export const compositeSignalCards: CompositeSignalCardData[] = [
  {
    title: 'News Catalyst + Technical',
    status: 'Bullish',
    confidence: 93,
    rows: [
      { label: 'Change', value: '+14%' },
      { label: 'Sentiment', value: 'Positive' },
      { label: 'News', value: '✓' },
      { label: 'Events', value: '✓' },
    ],
    evidence: [
      'Positive earnings surprise',
      'Analyst upgrades trending',
      'Social sentiment strongly positive',
      'Gap-up confirmed by volume',
    ],
    interpretation:
      'Fundamental catalyst aligning with technical setup. Attention velocity spiking.',
  },
  {
    title: 'Volatility + Momentum',
    status: 'Bullish',
    confidence: 85,
    rows: [
      { label: 'ATR (14)', value: 'Expanding' },
      { label: 'RSI (14)', value: '64.2' },
      { label: 'MACD', value: 'Bullish Cross' },
      { label: 'BB Position', value: 'Upper Band' },
    ],
    evidence: [
      'Volatility expansion indicates trend start',
      'RSI is in strong bullish continuation territory',
      'MACD histogram showing increasing buying momentum',
      'Breakout above 20-day resistance line',
    ],
    interpretation:
      'Strong price momentum confirmed by volatility expansion. Trend following signals are highly active.',
  },
  {
    title: 'Macro + Trend Alignment',
    status: 'Neutral',
    confidence: 60,
    rows: [
      { label: 'Sector Rel', value: 'Weakness' },
      { label: 'Beta vs SPY', value: '1.24' },
      { label: 'Put/Call Ratio', value: '1.05' },
      { label: '200 SMA Dist', value: '+1.2%' },
    ],
    evidence: [
      'Underperforming industry peers over last 30 days',
      'Macro rate environment remains high headwind',
      'Put/Call ratio showing defensive option hedging',
      'Major support holding at the 200-day moving average',
    ],
    interpretation:
      'Macro headwinds are capping immediate upside. Consolidated range-bound action expected near support.',
  },
  {
    title: 'Order Flow + Institutional',
    status: 'Bullish',
    confidence: 78,
    rows: [
      { label: 'Block Trades', value: 'Buy Bias' },
      { label: 'Dark Pool', value: 'Accumulation' },
      { label: 'Net Inflows', value: '+$42.5M' },
      { label: 'Short Interest', value: 'Declining' },
    ],
    evidence: [
      'Large block buy orders outnumbering sell orders 3:1',
      'High dark pool volume prints at key support levels',
      'Institutional net inflows increasing over past 5 days',
      'Short sellers covering positions steadily',
    ],
    interpretation:
      'Institutional accumulation patterns detected in order flow. Downside appears well protected by block bids.',
  },
];
