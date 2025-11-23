import { useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useAIChartBotMessageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    getMessageWrapper: (sender: 'user' | 'ai') => ({
      ...commonStyles.flexColumnGap(0),
      alignItems: sender === 'user' ? ('flex-end' as const) : ('flex-start' as const),
      width: '100%',
    }),
    getMessageBubble: (sender: 'user' | 'ai') => ({
      maxWidth: '75%',
      padding: theme.spacing(1.5, 2),
      ...commonStyles.borderRadius(1.5),
      ...commonStyles.backgroundColor(
        sender === 'user' ? themeColors.grey1 : themeColors.grey2
      ),
      ...commonStyles.flexColumnGap(0.5),
    }),
    getMessageText: (sender: 'user' | 'ai') => ({
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      lineHeight: 1.5,
      wordWrap: 'break-word' as const,
    }),
    getTimestamp: (sender: 'user' | 'ai') => ({
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: (theme.typography.body2.fontSize || '12px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      alignSelf: 'flex-end' as const,
      ...commonStyles.mt(0.5),
    }),
  };
};

