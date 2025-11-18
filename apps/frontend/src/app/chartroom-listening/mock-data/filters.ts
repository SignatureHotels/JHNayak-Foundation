export interface FilterOption {
  id: string;
  label: string;
}

export interface FilterCategory {
  id: string;
  label: string;
  options: FilterOption[];
}

export const filterCategories: FilterCategory[] = [
  {
    id: 'country',
    label: 'Country',
    options: [
      { id: 'china', label: 'China' },
      { id: 'japan', label: 'Japan' },
      { id: 'korea', label: 'Korea' },
    ],
  },
  {
    id: 'platform',
    label: 'Platform Category',
    options: [
      { id: 'all', label: 'All' },
      { id: 'dedicated-stock-forum', label: 'Dedicated Stock Forum' },
      { id: 'social-media', label: 'Social Media' },
      { id: 'video-streaming', label: 'Video & Streaming' },
      { id: 'official-corp', label: 'Official & Corp. Sources' },
      { id: 'strategic-methods', label: 'Strategic Methods' },
    ],
  },
  {
    id: 'source',
    label: 'Source',
    options: [
      { id: 'weibo', label: 'Weibo' },
      { id: 'xueqiu', label: 'Xueqiu' },
      { id: 'douyin', label: 'Douyin' },
    ],
  },
  {
    id: 'influencers',
    label: 'Influencers',
    options: [
      { id: 'xie-na', label: 'Xie Na' },
      { id: 'he-jiong', label: 'He Jiong' },
      { id: 'yang-mi', label: 'Yang Mi' },
      { id: 'chen-kun', label: 'Chen Kun' },
      { id: 'zhao-liying', label: 'Zhao Liying' },
    ],
  },
];

