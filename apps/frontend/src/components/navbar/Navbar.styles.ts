import { themeColors } from '../../theme/palette';
import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useNavbarStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      display: 'block',
      height: theme.spacing(8),
      backgroundColor: themeColors.grey2,
      borderBottom: `1px solid ${themeColors.grey3}`,
    },
    navbarFlex: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      height: '100%',
    },
    logo: {
      height: 28,
      objectFit: 'contain' as const,
    },
    rightSection: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    iconButton: {
      padding: 1,
      color: themeColors.white,
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
      },
    },
    badge: {
      '& .MuiBadge-badge': {
        backgroundColor: themeColors.white,
        color: themeColors.black,
        width: 6,
        height: 6,
        minWidth: 6,
      },
    },
    divider: {
      width: '1px',
      height: 24,
      backgroundColor: themeColors.grey3,
      margin: theme.spacing(0, 0.25),
    },
    profileSection: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      cursor: 'pointer',
      padding: theme.spacing(0.5, 0.5),
      borderRadius: theme.shape.borderRadius,
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.04)',
      },
    },
    avatar: {
      width: 32,
      height: 32,
      border: `2px solid ${themeColors.grey3}`,
    },
    userInfo: {
      display: 'flex',
      flexDirection: 'column',
    },
    userName: {
      color: themeColors.white,
      fontWeight: 500,
      fontSize: '0.875rem',
      lineHeight: 1.2,
    },
    accountId: {
      color: themeColors.textSecondary,
      fontSize: '0.7rem',
      lineHeight: 1.1,
    },
    menuPaper: {
      backgroundColor: themeColors.grey2,
      border: `1px solid ${themeColors.grey3}`,
      color: themeColors.white,
      marginTop: 1,
      minWidth: 200,
    },
    menuItem: {
      fontSize: '0.875rem',
      padding: theme.spacing(1.5, 2),
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
      },
    },
    menuDivider: {
      borderColor: themeColors.grey3,
      margin: '0 !important',
    },
  };
};
