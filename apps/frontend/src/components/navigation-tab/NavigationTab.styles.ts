import { useTheme, alpha } from '@mui/material';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useNavigationTabStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      backgroundColor: themeColors.black,
      width: '100%',
      position: 'relative' as const,
      zIndex: 1200,
    },
    leftSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.paddingY(1.5),
    },
    flexContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    tabButton: {
      padding: `${theme.spacing(1.5)} ${theme.spacing(3)}`,
      minHeight: theme.spacing(5), // 40px
      ...commonStyles.borderRadius(0.75),
      border: '1px solid transparent',
      backgroundColor: 'transparent',
      cursor: 'pointer',
      position: 'relative' as const,
      minWidth: 'auto',
      textTransform: 'none' as const,
      // fontSize, fontWeight, and fontFamily handled by Button component (Typography variant="body1")
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
      },
    },
    activeTabButton: {
      border: `1px solid ${themeColors.lightBlue}`,
      color: themeColors.lightBlue,
      '&::after': {
        content: '""',
        position: 'absolute',
        bottom: theme.spacing(-2),
        left: -1,
        right: -1,
        height: theme.spacing(0.25), // 2px
        backgroundColor: themeColors.lightBlue,
        borderRadius: '0 0 2px 2px',
      },
    },
    inactiveTabButton: {
      color: themeColors.textSecondary,
    },
    rightSection: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(2),
      marginLeft: 'auto',
    },
    searchWrapper: {
      display: 'flex',
      alignItems: 'center',
      minWidth: theme.spacing(35), // 280px
      maxWidth: theme.spacing(43.75), // 350px
      [theme.breakpoints.down('md')]: {
        minWidth: '100%',
        maxWidth: '100%',
      },
    },
    searchField: {
      height: theme.spacing(3), // 24px
      minHeight: theme.spacing(3),
      padding: '0 !important',
      display: 'flex',
      alignItems: 'center',

      '& .MuiOutlinedInput-root': {
        height: theme.spacing(3),
        minHeight: theme.spacing(3),
        padding: '0 !important',
      },

      '& .MuiOutlinedInput-input': {
        padding: '0 8px !important',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        fontSize: '0.8125rem', // 13px
      },

      // Ensure icons are centered and fit
      '& .MuiIconButton-root': {
        padding: theme.spacing(0.5),
        height: '20px',
        width: '20px',
        minWidth: '20px',
        '& svg': {
          width: '14px',
          height: '14px',
        },
      },
    },
  };
};

