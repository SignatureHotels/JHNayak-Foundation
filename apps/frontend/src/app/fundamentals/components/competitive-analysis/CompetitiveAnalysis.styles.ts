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
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: '350px', // Ensure consistent min-height
      [theme.breakpoints.down('md')]: {
        padding: theme.spacing(1.5),
      },
    },
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    title: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h5"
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
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.6,
      textAlign: 'left',
    },
    boldContentText: {
      color: themeColors.white,
      fontWeight: 'bold',
      lineHeight: 1.6,
    },
    pointsList: {
      ...commonStyles.flexColumnGap(2),
      width: '100%',
      maxHeight: theme.spacing(40), // Limit height
      overflowY: 'auto',
      paddingRight: theme.spacing(1),
      '&::-webkit-scrollbar': {
        width: '6px',
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: themeColors.grey3,
        borderRadius: '3px',
      },
      '&::-webkit-scrollbar-thumb:hover': {
        backgroundColor: themeColors.grey2,
      },
      flex: 1,
    },
    pointItem: {
      ...commonStyles.paddingBottom(2),
      paddingTop: theme.spacing(1.5),
      borderBottom: `1px solid ${themeColors.grey2}`,
      '&:last-child': {
        borderBottom: 'none',
        paddingBottom: 0,
      },
      '&:first-of-type': {
        paddingTop: 0,
      },
    },
    showMoreContainer: {
      ...commonStyles.mt(1),
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
    },
    showMoreButton: {
      color: themeColors.lightBlue,
      textTransform: 'none',
      fontSize: theme.typography.body2.fontSize as string,
      '&:hover': {
        backgroundColor: 'rgba(79, 195, 247, 0.1)',
      },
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
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
    },
  };
};

