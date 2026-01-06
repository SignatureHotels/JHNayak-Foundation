export interface WordCloudWord {
  id: string;
  text: string;
  size: 'large' | 'medium' | 'small'; // For compatibility, but we'll use fontSize directly
  fontSize?: number; // Optional: direct font size in pixels for unique sizing
  weight: number; // For sorting/ordering
  color: 'white' | 'green' | 'red' | 'lightBlue' | 'warning' | 'textSecondary';
  sample_messages?: any[];
}

export const wordCloudData: WordCloudWord[] = [
  {
    id: '1',
    text: 'High Merger',
    size: 'large',
    weight: 10,
    color: 'white',
  },
  {
    id: '2',
    text: 'loss',
    size: 'large',
    weight: 9,
    color: 'red',
  },
  {
    id: '3',
    text: 'target',
    size: 'large',
    weight: 8,
    color: 'white',
  },
  {
    id: '4',
    text: 'High EPS',
    size: 'medium',
    weight: 7,
    color: 'white',
  },
  {
    id: '5',
    text: '54% people reacted positive',
    size: 'medium',
    weight: 6,
    color: 'white',
  },
  {
    id: '6',
    text: 'High Risk',
    size: 'medium',
    weight: 5,
    color: 'red',
  },
  {
    id: '7',
    text: 'innovation',
    size: 'small',
    weight: 4,
    color: 'white',
  },
  {
    id: '8',
    text: 'volatility',
    size: 'small',
    weight: 3,
    color: 'white',
  },
  {
    id: '9',
    text: 'acquisition',
    size: 'small',
    weight: 2,
    color: 'white',
  },
  {
    id: '10',
    text: '46% Negative Reaction',
    size: 'medium',
    weight: 6,
    color: 'red',
  },
  {
    id: '11',
    text: 'growth',
    size: 'small',
    weight: 1,
    color: 'white',
  },
  {
    id: '12',
    text: 'Risk',
    size: 'small',
    weight: 1,
    color: 'red',
  },
  {
    id: '13',
    text: 'loss',
    size: 'small',
    weight: 2,
    color: 'red',
  },
  {
    id: '14',
    text: 'volatility',
    size: 'small',
    weight: 1,
    color: 'white',
  },
  {
    id: '15',
    text: 'acquisition',
    size: 'small',
    weight: 1,
    color: 'white',
  },
  {
    id: '16',
    text: 'loss',
    size: 'small',
    weight: 1,
    color: 'red',
  },
];

