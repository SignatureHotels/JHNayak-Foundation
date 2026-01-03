import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCompanyProfileStyles = () => {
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
      ...commonStyles.padding(2),
      height: '100%',
      overflow: 'hidden',
      [theme.breakpoints.down('md')]: {
        padding: theme.spacing(1.5),
      },
    },
    title: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h5"
      lineHeight: 1.25,
    },
    detailsContainer: {
      ...commonStyles.flexColumnGap(1.5),
      width: '100%',
    },
    detailRow: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignStart,
      width: '100%',
    },
    detailLabel: {
      color: alpha(themeColors.white, 0.7),
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
      textAlign: 'left',
      flexShrink: 0,
      minWidth: theme.spacing(17.5), // 140px / 8 = 17.5
      [theme.breakpoints.down('md')]: {
        minWidth: theme.spacing(12.5), // 100px / 8 = 12.5
      },
    },
    detailValue: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
      textAlign: 'left',
      flex: 1,
      wordBreak: 'break-word',
    },
    websiteLink: {
      color: themeColors.lightBlue,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
      textDecoration: 'none',
      '&:hover': {
        textDecoration: 'underline',
      },
    },
    piotroskiScore: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
    },
    description: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.6,
      textAlign: 'left',
      flex: 1,
      overflowY: 'auto',
      minHeight: 0,
    },
  };
};
