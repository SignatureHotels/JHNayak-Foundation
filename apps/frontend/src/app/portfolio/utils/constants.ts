import { mdiCash, mdiClockTimeTwoOutline, mdiChevronDown, mdiCheck, mdiClose, mdiPlus, mdiCompareHorizontal, mdiDownload, mdiDeleteOutline } from '@mdi/js';
import { themeColors } from '../../../theme/palette';

export enum Flags {
  EARNINGS = 'Earnings',
  VOLUME_SPIKE = 'Volume Spike',
  POLICY_RISK = 'Policy Risk',
}

export const FlagIconMap = {
  [Flags.EARNINGS]: mdiCash,
  [Flags.VOLUME_SPIKE]: mdiCash,
  [Flags.POLICY_RISK]: mdiClockTimeTwoOutline,
};

export const ComponentIcons = {
  CHEVRON_DOWN: mdiChevronDown,
  CHECK: mdiCheck,
  CLOSE: mdiClose,
  PLUS: mdiPlus,
  COMPARE_STOCKS: mdiCompareHorizontal,
  DOWNLOAD: mdiDownload,
  DELETE: mdiDeleteOutline,
};

export const ComponentLabels = {
  COMPARE_STOCKS: 'Compare Stocks',
  DOWNLOAD: 'Download',
  METRIC: 'Metric',
  INDUSTRY_AVERAGE: 'Industry Average',
  NO_DATA: 'N/A',
};

export const ComponentColors = {
  ICON_PRIMARY: themeColors.white,
};

// Filter constants
export const FILTER_SECTORS = [
  'Healthcare',
  'Technology',
  'Travel',
  'Manufacturing',
  'Finance',
  'Pharma',
  'Science',
  'Biotech',
  'Services',
] as const;

export const FILTER_SENTIMENTS = ['Bullish', 'Neutral', 'Bearish'] as const;

export const FILTER_MARKET_CAPS = ['Large', 'Small', 'Mid'] as const;