import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useDownloadOptionCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    card: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(1),
      ...commonStyles.padding(2),
      cursor: 'pointer',
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey2),
      },
    },
    optionText: {
      flex: 1,
      ...commonStyles.flexColumnGap(0.5),
    },
    titleText: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight as number,
    },
    descriptionText: {
      color: themeColors.textSecondary,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    iconColor: themeColors.white,
  };
};

