import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useWordCloudHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(2, 3),
    },
    headerTitle: {
      color: themeColors.white,
      fontSize: (theme.typography.h6.fontSize || '16px') as string,
      fontWeight: (theme.typography.h6.fontWeight || 600) as number,
      lineHeight: 1.5,
    },
    copyButton: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    },
  };
};

