export interface Alert {
  id: string;
  icon: 'exclamation' | 'trending';
  message: string;
}

export const alertsData: Alert[] = [
  {
    id: '1',
    icon: 'exclamation',
    message:
      'Mention volume for MicroPort (0853.HK) has surged 180% in the last hour, exceeding the 7-day average.',
  },
  {
    id: '2',
    icon: 'trending',
    message:
      '(0853.HK) is now a top trending topic on Xueqiu (雪球) with over 1,000 posts following morning trade.',
  },
  {
    id: '3',
    icon: 'trending',
    message:
      'Negative sentiment for MicroPort (0853.HK) has crossed the 70% threshold following its Q3 earnings call.',
  },
  {
    id: '4',
    icon: 'exclamation',
    message:
      'Trading volume for MicroPort (0853.HK) has increased by 250% compared to yesterday.',
  },
  {
    id: '5',
    icon: 'trending',
    message:
      'MicroPort (0853.HK) price target has been revised by 3 major analysts in the past 24 hours.',
  },
  {
    id: '6',
    icon: 'exclamation',
    message:
      'Social media mentions for MicroPort (0853.HK) have reached an all-time high this week.',
  },
  {
    id: '7',
    icon: 'trending',
    message:
      'MicroPort (0853.HK) is trending on multiple financial platforms with over 5,000 combined mentions.',
  },
  {
    id: '8',
    icon: 'exclamation',
    message:
      'Unusual trading activity detected for MicroPort (0853.HK) with large block trades in the last hour.',
  },
  {
    id: '9',
    icon: 'trending',
    message:
      'Positive sentiment for MicroPort (0853.HK) has increased by 45% following recent news announcements.',
  },
  {
    id: '10',
    icon: 'exclamation',
    message:
      'MicroPort (0853.HK) has been added to multiple watchlists by institutional investors.',
  },
  {
    id: '11',
    icon: 'trending',
    message:
      'Analyst coverage for MicroPort (0853.HK) has expanded with 2 new research reports published today.',
  },
  {
    id: '12',
    icon: 'exclamation',
    message:
      'MicroPort (0853.HK) options activity has spiked with call volume exceeding put volume by 3:1.',
  },
];

export const totalAlerts = alertsData.length;
