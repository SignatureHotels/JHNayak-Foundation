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
    },
    container: {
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
      fontSize: (theme.typography.body1.fontSize || '16px') as string,
      fontWeight: (theme.typography.body1.fontWeight || 400) as number,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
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
        height: '2px',
        backgroundColor: themeColors.lightBlue,
        borderRadius: '0 0 2px 2px',
      },
    },
    inactiveTabButton: {
      color: themeColors.textSecondary,
    },
  };
};

