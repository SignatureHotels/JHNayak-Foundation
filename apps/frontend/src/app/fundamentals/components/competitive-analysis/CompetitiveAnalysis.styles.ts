import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCompetitiveAnalysisStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      ...commonStyles.flexColumnGap(0),
    },
    content: {
      ...commonStyles.flexColumnGap(2),
      padding: theme.spacing(2),
      position: 'relative',
    },
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize || '18px',
      fontWeight: theme.typography.h5.fontWeight || 600,
      lineHeight: 1.25,
    },
    copyButton: {
      padding: theme.spacing(0.5),
      minWidth: 'auto',
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    textContent: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.6,
      textAlign: 'left',
      flex: 1,
    },
    footer: {
      ...commonStyles.flexRowGap(0),
      justifyContent: 'flex-end',
      ...commonStyles.flexAlignCenter,
      width: '100%',
      marginTop: 'auto',
      ...commonStyles.paddingTop(1),
    },
    aiGenerated: {
      color: themeColors.green,
      fontSize: theme.typography.body2.fontSize || '12px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
    },
  };
};

