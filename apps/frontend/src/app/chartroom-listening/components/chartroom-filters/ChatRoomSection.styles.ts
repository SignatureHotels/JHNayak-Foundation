import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useChatRoomSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    categorySection: {
      ...commonStyles.flexColumnGap(1.5),
    },
    categoryTitle: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.button.fontWeight || 500) as number,
      lineHeight: 1.5,
    },
    chatRoomOptions: {
      ...commonStyles.flexColumnGap(0.5),
    },
    chatRoomOption: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    checkbox: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      '&.Mui-checked': {
        color: themeColors.green,
      },
      '& .MuiSvgIcon-root': {
        fontSize: theme.spacing(2.25), // 18px / 8 = 2.25
      },
    },
    chatRoomLabel: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '13px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      lineHeight: 1.5,
      wordBreak: 'break-all' as const,
    },
  };
};

