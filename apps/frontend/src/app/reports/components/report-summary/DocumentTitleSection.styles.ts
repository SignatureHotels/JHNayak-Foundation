import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useDocumentTitleSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
    },
    menuIcon: {
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.8,
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      lineHeight: 1.5,
    },
  };
};

