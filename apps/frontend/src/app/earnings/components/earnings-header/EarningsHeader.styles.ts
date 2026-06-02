import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useEarningsHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
      ...commonStyles.mb(3),
    },
    leftSection: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.8,
      },
    },
    backIcon: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
    },
    title: {
      color: themeColors.white,
      position: 'relative' as const,
      ...commonStyles.paddingBottom(0.5),
      // fontSize, fontFamily, and fontWeight handled by Typography variant="h5"
      '&::after': {
        content: '""',
        position: 'absolute' as const,
        bottom: 0,
        left: 0,
        right: 0,
        height: theme.spacing(0.25), // 2px
        backgroundColor: alpha(themeColors.lightBlue, 0.5),
      },
    },
    rightSection: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      justifyContent: 'flex-end',
    },
    scopeToggleGroup: {
      height: theme.spacing(5),
      backgroundColor: themeColors.grey2,
      border: `1px solid ${alpha(themeColors.white, 0.12)}`,
      ...commonStyles.borderRadius(1),
      overflow: 'hidden',
      '& .MuiToggleButtonGroup-grouped': {
        border: 0,
        margin: 0,
        '&:not(:first-of-type)': {
          borderLeft: `1px solid ${alpha(themeColors.white, 0.08)}`,
        },
      },
    },
    scopeToggleButton: {
      minWidth: theme.spacing(13),
      height: theme.spacing(5),
      color: themeColors.textSecondary,
      textTransform: 'none' as const,
      fontWeight: 700,
      letterSpacing: 0,
      ...commonStyles.paddingX(2),
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.08),
        color: themeColors.white,
      },
      '&.Mui-selected': {
        backgroundColor: alpha(themeColors.lightBlue, 0.18),
        color: themeColors.lightBlue,
        '&:hover': {
          backgroundColor: alpha(themeColors.lightBlue, 0.24),
        },
      },
    },
  };
};
