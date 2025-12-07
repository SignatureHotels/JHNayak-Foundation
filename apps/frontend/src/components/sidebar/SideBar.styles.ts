import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useSidebarStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    sidebar: (isCollapsed: boolean) => ({
      position: 'fixed' as const,
      top: theme.spacing(14), // Below Navbar (64px) + NavigationTab (48px) = 112px
      left: 0,
      bottom: 0,
      width: isCollapsed ? theme.spacing(7.5) : theme.spacing(30), // 60px : 240px
      backgroundColor: themeColors.grey1,
      borderRight: `1px solid ${alpha(themeColors.white, 0.1)}`,
      zIndex: 998,
      transition: 'width 0.3s ease',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column' as const,
      height: `calc(100vh - ${theme.spacing(14)})`, // Full height minus navbar and navigation tab
      maxHeight: `calc(100vh - ${theme.spacing(14)})`,
    }),
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(0, 1.5, 1, 1.5), // top, right, bottom, left - reduced bottom padding
      minHeight: theme.spacing(7), // 56px
      marginTop: theme.spacing(1),
    },
    spacer: {
      flex: 1,
    },
    collapseButton: {
      padding: theme.spacing(0),
      minWidth: 'auto',
      borderRadius: '50%',
      marginTop: theme.spacing(4),
      backgroundColor: alpha(themeColors.white, 0.1),
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.15),
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    chevronIcon: (isCollapsed: boolean) => ({
      transform: isCollapsed ? 'rotate(180deg)' : 'rotate(0deg)',
      transition: 'transform 0.3s ease',
    }),
    menuContainer: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      padding: theme.spacing(0, 0), // Removed top padding to reduce gap
      overflowY: 'auto' as const,
      overflowX: 'hidden' as const,
      // Transparent scrollbar
      '&::-webkit-scrollbar': {
        width: theme.spacing(0.5), // 4px
      },
      '&::-webkit-scrollbar-track': {
        backgroundColor: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: 'transparent',
        borderRadius: theme.spacing(0.25), // 2px
      },
      scrollbarWidth: 'thin' as const,
      scrollbarColor: 'transparent transparent',
    },
    menuItem: (isActive: boolean, isCollapsed: boolean) => ({
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      position: 'relative' as const,
      padding: theme.spacing(1.5, isCollapsed ? 1.5 : 2),
      margin: theme.spacing(0.5, 1),
      cursor: 'pointer',
      borderRadius: theme.spacing(1),
      backgroundColor: isActive
        ? alpha(themeColors.lightBlue, 0.1)
        : 'transparent',
      transition: 'background-color 0.2s ease',
      minHeight: theme.spacing(6), // 48px
      '&:hover': {
        backgroundColor: isActive
          ? alpha(themeColors.lightBlue, 0.15)
          : alpha(themeColors.white, 0.05),
      },
      '& svg': {
        flexShrink: 0,
      },
    }),
    activeIndicator: {
      position: 'absolute' as const,
      left: 0,
      top: '50%',
      transform: 'translateY(-50%)',
      width: theme.spacing(0.5), // 4px
      height: '60%',
      backgroundColor: themeColors.lightBlue,
      borderRadius: '0 2px 2px 0',
    },
    menuItemText: (isActive: boolean) => ({
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body1"
      color: isActive ? themeColors.lightBlue : themeColors.white,
      whiteSpace: 'nowrap' as const,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      fontWeight: isActive
        ? (theme.typography.fontWeightMedium || 500)
        : (theme.typography.fontWeightRegular || 400),
    }),
  };
};

