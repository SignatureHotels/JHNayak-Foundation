// utils/constants.ts
import { mdiArrowLeft, mdiArrowRight, mdiFilter, mdiClose, mdiChevronDown, mdiChatOutline, mdiArrowUp, mdiArrowDown, mdiAlert, mdiTrendingUp, mdiContentCopy, mdiSend, mdiMagnify } from '@mdi/js';
import { themeColors } from '../../../theme/palette';

export const ComponentIcons = {
  ARROW_LEFT: mdiArrowLeft,
  ARROW_RIGHT: mdiArrowRight,
  FILTER: mdiFilter,
  CLOSE: mdiClose,
  CHEVRON_DOWN: mdiChevronDown,
  CHAT: mdiChatOutline,
  ARROW_UP: mdiArrowUp,
  ARROW_DOWN: mdiArrowDown,
  ALERT: mdiAlert,
  TRENDING_UP: mdiTrendingUp,
  COPY: mdiContentCopy,
  SEND: mdiSend,
  MAGNIFY: mdiMagnify,
} as const;

export const ComponentColors = {
  TEXT_WHITE: '#FFFFFF',
  TEXT_WHITE_70: 'rgba(255, 255, 255, 0.7)',
  TEXT_BLACK: '#000000',
  BORDER_DEFAULT: 'rgba(255, 255, 255, 0.1)',
  BORDER_HOVER: 'rgba(255, 255, 255, 0.2)',
  BG_BLACK: themeColors.black,
  BG_GREY1: themeColors.grey1,
  BG_GREY2: themeColors.grey2,
} as const;

export const ComponentLabels = {
  CHATROOM_LISTENING: 'Chatroom Listening',
  SEARCH_STOCK: 'Search Stock',
  FILTER: 'Filter',
  CLEAR_FILTERS: 'Clear Filters',
  CASUALITY_ANALYSIS_WITH_SENTIMENT_SCORE: 'Casuality Analysis with Sentiment Score',
  ACTIVE_CHATBOX: 'Active Chatbox',
  COMMENTS: 'Comments',
  SOURCE: 'Source:',
  ALERT: 'Alert',
  ALERTS: 'Alerts',
  WORD_CLOUD: 'Word Cloud',
  CHAT_WITH_ARGUS_AI: 'Chat with Argus AI',
  TYPE_HERE: 'Type here',
  CHAT_ROOM: 'Chat Room',
  DEDICATED_SEARCH: 'Dedicated Search',
  SEARCH: 'Search',
} as const;

