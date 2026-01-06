import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useWordCloudStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      maxWidth: theme.spacing(110), // 880px / 8 = 110
      ...commonStyles.backgroundColor(themeColors.black),
      height: theme.spacing(35.625), // 261px / 8 = 32.625
      padding: 0,
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      boxSizing: 'border-box' as const,
      [theme.breakpoints.down('lg')]: {
        maxWidth: '100%',
        height: 'auto',
        minHeight: theme.spacing(28),
      },
      [theme.breakpoints.down('md')]: {
        minHeight: theme.spacing(24),
      },
    },
    loadingContainer: {
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyCenter,
      flex: 1,
      minHeight: theme.spacing(20),
      color: alpha(themeColors.white, 0.7),
      // fontSize handled by Typography variant="body2"
      padding: theme.spacing(3),
    },
    emptyContainer: {
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyCenter,
      flex: 1,
      minHeight: theme.spacing(20),
      color: alpha(themeColors.white, 0.7),
      // fontSize handled by Typography variant="body2"
      padding: theme.spacing(3),
    },
  };
};

export const useWordCloudHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(1, 2),
    },
    headerTitle: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h6"
      lineHeight: 1.5,
    },
    copyButton: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    },
  };
};

export const useWordCloudContentStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    scrollContainer: {
      flex: 1,
      width: '100%',
      minHeight: 0,
      overflowY: 'auto' as const,
      overflowX: 'hidden' as const,
      boxSizing: 'border-box' as const, // Fix for width + padding
      // Transparent scrollbar for Chrome, Safari and Opera
      '&::-webkit-scrollbar': {
        width: theme.spacing(1), // 8px
        height: theme.spacing(1), // 8px
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        background: alpha(themeColors.white, 0.2),
        borderRadius: theme.spacing(0.5), // 4px
        '&:hover': {
          background: alpha(themeColors.white, 0.3),
        },
      },
      // Transparent scrollbar for Firefox
      scrollbarWidth: 'thin' as const,
      scrollbarColor: `${alpha(themeColors.white, 0.2)} transparent`,
    },
    wordCloudContainer: {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      alignContent: 'flex-start',
      justifyContent: 'center',
      gap: theme.spacing(1, 1.5),
      padding: theme.spacing(2),
      width: '100%',
      boxSizing: 'border-box' as const, // Fix for width + padding
    },
    getWord: (
      size: 'large' | 'medium' | 'small',
      color: 'white' | 'green' | 'red' | 'lightBlue' | 'warning' | 'textSecondary',
      customFontSize?: number
    ) => {
      // Map color names to theme colors
      const colorMap: Record<
        'white' | 'green' | 'red' | 'lightBlue' | 'warning' | 'textSecondary',
        string
      > = {
        white: themeColors.white,
        green: themeColors.green,
        red: themeColors.red,
        lightBlue: themeColors.lightBlue,
        warning: themeColors.warning,
        textSecondary: themeColors.textSecondary,
      };

      // Use custom font size if provided (for unique sizing), otherwise use default based on size
      let fontSizeValue: string;
      let fontWeight: number;

      if (customFontSize !== undefined && customFontSize > 0) {
        // Use the unique font size calculated for this word
        fontSizeValue = `${customFontSize}px`;
        // Adjust fontWeight based on font size
        if (customFontSize >= 26) {
          fontWeight = (theme.typography.button.fontWeight || 600) as number;
        } else if (customFontSize >= 20) {
          fontWeight = (theme.typography.body1.fontWeight || 500) as number;
        } else {
          fontWeight = (theme.typography.body2.fontWeight || 400) as number;
        }
      } else {
        // Fallback to size-based font sizes
        if (size === 'large') {
          fontSizeValue = `${theme.spacing(4)}`; // 32px
          fontWeight = (theme.typography.button.fontWeight || 600) as number;
        } else if (size === 'medium') {
          fontSizeValue = `${theme.spacing(2.5)}`; // 20px
          fontWeight = (theme.typography.body1.fontWeight || 500) as number;
        } else {
          fontSizeValue = `${theme.spacing(1.75)}`; // 14px
          fontWeight = (theme.typography.body2.fontWeight || 400) as number;
        }
      }

      return {
        color: colorMap[color],
        fontSize: fontSizeValue,
        fontWeight,
        lineHeight: 1.2,
        textAlign: 'center' as const,
        whiteSpace: 'normal' as const,
        wordBreak: 'break-word' as const,
        display: 'inline-block' as const,
        maxWidth: '100%',
        margin: 0,
        padding: 0,
      };
    },
  };
};
