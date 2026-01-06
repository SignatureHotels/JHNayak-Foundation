// utils/constants.ts
import { alpha } from '@mui/material';
import { mdiArrowLeft, mdiArrowRight, mdiFilter, mdiClose, mdiChevronDown, mdiChatOutline, mdiArrowUp, mdiArrowDown, mdiAlert, mdiTrendingUp, mdiContentCopy, mdiSend, mdiMagnify, mdiFullscreen, mdiRefresh } from '@mdi/js';
import { themeColors } from '../../../theme/palette';

export const COMPONENT_ICONS = {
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
  FULLSCREEN: mdiFullscreen,
  REFRESH: mdiRefresh,
} as const;

export const COMPONENT_COLORS = {
  TEXT_WHITE: themeColors.white,
  TEXT_WHITE_70: alpha(themeColors.white, 0.7),
  TEXT_BLACK: themeColors.black,
  BORDER_DEFAULT: alpha(themeColors.white, 0.1),
  BORDER_HOVER: alpha(themeColors.white, 0.2),
  BG_BLACK: themeColors.black,
  BG_GREY1: themeColors.grey1,
  BG_GREY2: themeColors.grey2,
} as const;

export const COMPONENT_LABELS = {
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
  TODAY: 'Today',
} as const;

