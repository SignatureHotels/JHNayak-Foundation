export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  relatedComments?: any[]; // Using any[] to match existing usage, ideally should be typed
  csvDownloadLink?: string;
  causality_analysis?: string;
  sources?: string[];
  isCustomLoading?: boolean;
  loadingStatusText?: string;
  chat_data_filename?: string;
}

export const chatMessages: ChatMessage[] = [
  {
    id: '1',
    sender: 'user',
    text: 'What caused the 12% rise after the EPS report?',
    timestamp: '12:09 P.M.',
  },
  {
    id: '2',
    sender: 'ai',
    text: "Stock drop correlated with investor discussions about 'low EPS' and 'high risk'. Mentions peaked on April 10 following a Reddit post linking weak quarterly earnings to revenue slowdown.",
    timestamp: '12:09 P.M.',
  },
  {
    id: '3',
    sender: 'user',
    text: 'how correlation between EPS and stock volatility.',
    timestamp: '12:09 P.M.',
  },
];

