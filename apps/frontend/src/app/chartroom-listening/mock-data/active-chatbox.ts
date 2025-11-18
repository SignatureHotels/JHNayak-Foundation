export interface ChatPost {
  id: string;
  username: string;
  timestamp: string;
  headline: string;
  source: string;
  upvotes: number;
  downvotes: number;
  profileImage?: string; // URL or path to profile image
}

export const chatPosts: ChatPost[] = [
  {
    id: '1',
    username: 'Alex John',
    timestamp: '2024-10-17 12:09 P.M.',
    headline: "The market doesn't like what it sees from MicroPort.",
    source: 'www.reddit/microportnews.com',
    upvotes: 90,
    downvotes: 15,
  },
  {
    id: '2',
    username: 'Brynn Wallner',
    timestamp: '2024-10-17 12:09 P.M.',
    headline: 'One-year price target revised upward to HK$13.06',
    source: 'www.reddit/microportnews.com',
    upvotes: 75,
    downvotes: 8,
  },
  {
    id: '3',
    username: 'Sarah Chen',
    timestamp: '2024-10-17 11:45 A.M.',
    headline: 'Strong Q3 earnings beat expectations by 15%',
    source: 'www.reddit/microportnews.com',
    upvotes: 120,
    downvotes: 12,
  },
  {
    id: '4',
    username: 'Michael Zhang',
    timestamp: '2024-10-17 11:30 A.M.',
    headline: 'New product launch scheduled for next quarter',
    source: 'www.reddit/microportnews.com',
    upvotes: 65,
    downvotes: 5,
  },
  {
    id: '5',
    username: 'Emma Wilson',
    timestamp: '2024-10-17 11:15 A.M.',
    headline: 'Analyst upgrades rating to Buy with price target increase',
    source: 'www.reddit/microportnews.com',
    upvotes: 88,
    downvotes: 10,
  },
];

export const totalComments = 123;

