export interface NewsFilters {
  stockSearch: string;
  fromDate: string;
  toDate: string;
  newsSearch: string;
}

export type NewsTab = 'all' | 'news' | 'events';
