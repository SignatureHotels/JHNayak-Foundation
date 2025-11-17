export interface ChatRoomOption {
  id: string;
  label: string;
  url?: string;
}

export const chatRoomOptions: ChatRoomOption[] = [
  {
    id: 'all',
    label: 'All',
  },
  {
    id: 'futunn',
    label: 'https://www.futunn.com/stock/00853-HK/community?lang=zh-cn',
    url: 'https://www.futunn.com/stock/00853-HK/community?lang=zh-cn',
  },
  {
    id: 'xueqiu',
    label: 'https://xueqiu.com/S/00853',
    url: 'https://xueqiu.com/S/00853',
  },
  {
    id: 'eastmoney',
    label: 'https://guba.eastmoney.com/list,hk00853.html',
    url: 'https://guba.eastmoney.com/list,hk00853.html',
  },
];

export const dedicatedSearchTags: string[] = ['Microport Annual Report'];

