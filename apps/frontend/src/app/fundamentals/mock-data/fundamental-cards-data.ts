import { FundamentalCardsData } from '../utils/types';

export const fundamentalCardsData: FundamentalCardsData = {
  cards: [
    {
      title: 'Valuation',
      metrics: [
        { label: 'Market Cap', value: '$275.5 B' },
        { label: 'Price to Sales', value: '$275.5 B' },
        { label: 'Price to book', value: '4.98' },
        { label: 'P/E Ratio', value: '20' },
      ],
    },
    {
      title: 'Cash Flow',
      metrics: [
        { label: 'Free Cash Flow Yield', value: '$275.5 B' },
        { label: 'FCF Per Share/Price', value: '($2.49/$169.12)' },
        { label: 'SBC Adj. Free Cash Flow Yield', value: '0.95%' },
        { label: 'Adj. FCF Per Share/Price', value: '($2.49/$169.12)' },
        { label: 'SBC Impact', value: '-32.78%' },
      ],
    },
    {
      title: 'Margin & Growth',
      metrics: [
        { label: 'Profit Margin', value: '$275.5 B' },
        { label: 'Operating Margin', value: '$275.5 B' },
        { label: 'Quarterly Earning (YoY)', value: '$275.5 B' },
        { label: 'Quarterly Revenue (YoY)', value: '31.17%' },
      ],
    },
    {
      title: 'Balance',
      metrics: [
        { label: 'Cash', value: '$275.5 B' },
        { label: 'Debt', value: '$275.5 B' },
        { label: 'Profit', value: '$275.5 B' },
        { label: 'Net', value: '31.17%' },
      ],
    },
  ],
};

