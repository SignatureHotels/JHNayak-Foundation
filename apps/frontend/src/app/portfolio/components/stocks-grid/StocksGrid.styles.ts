import { useTheme, Theme } from '@mui/material';
import { alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useStocksGridStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardLayout: {
      ...commonStyles.mt(3),
    },
    headerContainer: {
      ...commonStyles.mb(2),
    },
    compareButton: {
      '& .MuiSvgIcon-root': {
        color: themeColors.textSecondary,
      },
    },
    gridContainer: {
      width: '100%',
    },
    checkboxCell: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      ...commonStyles.paddingY(1),
      borderRight: 'none',
    },
    checkboxHeader: {
      ...commonStyles.paddingY(1),
      textAlign: 'center' as const,
      borderRight: 'none',
    },
    tickerCell: {
      ...commonStyles.paddingX(1),
      borderLeft: 'none',
    },
    tickerHeader: {
      ...commonStyles.paddingX(1),
      textAlign: 'center' as const,
      borderLeft: 'none',
    },
    companyCell: {
      ...commonStyles.paddingX(1.5),
    },
    companyHeader: {
      ...commonStyles.paddingX(1.5),
      textAlign: 'center' as const,
    },
    numericCell: {
      ...commonStyles.paddingX(1),
      textAlign: 'left' as const,
    },
    numericHeader: {
      ...commonStyles.paddingX(1),
      textAlign: 'center' as const,
    },
    centeredCell: {
      ...commonStyles.paddingX(1),
    },
    centeredHeader: {
      ...commonStyles.paddingX(1),
      textAlign: 'center' as const,
    },
    flagCell: {
      ...commonStyles.paddingX(1.5),
    },
    flagHeader: {
      ...commonStyles.paddingX(1.5),
      textAlign: 'center' as const,
    },
    gridContainerStyle: {
      height: theme.spacing(62.5), // 500px = 62.5 * 8px
      width: '100%',
    },
    checkboxColumnWidth: (() => {
      const spacingValue = theme.spacing(6.25); // 50px = 6.25 * 8px
      return typeof spacingValue === 'string'
        ? parseInt(spacingValue, 10)
        : spacingValue;
    })(),
    agGridCustomStyles: `
      .ag-theme-material .ag-pinned-left-cols-container .ag-header-cell:first-child,
      .ag-theme-material .ag-pinned-left-cols-container .ag-cell:first-child {
        border-right: none !important;
      }
      .ag-theme-material .ag-center-cols-container .ag-header-cell:first-child,
      .ag-theme-material .ag-center-cols-container .ag-cell:first-child {
        border-left: none !important;
      }
    `,
  };
};

type CellRendererStyleType = 'price' | 'sentiment' | 'flag' | 'checkbox' | 'volume';

type CellRendererStyles =
  | {
      root: Record<string, unknown>;
      checkboxBox: Record<string, unknown>;
      checkmark: Record<string, unknown>;
    }
  | {
      root: Record<string, unknown>;
      iconColor: string;
      textColor: 'greenText' | 'redText';
    }
  | {
      root: Record<string, unknown>;
      sentimentBadge: Record<string, unknown>;
    }
  | {
      root: Record<string, unknown>;
      flagChip: Record<string, unknown>;
      textOverflow: Record<string, unknown>;
    }
  | {
      root: Record<string, unknown>;
      text: Record<string, unknown>;
    };

export const useCellRendererStyles = (
  type: CellRendererStyleType,
  props?: {
    isPositive?: boolean;
    isSelected?: boolean;
    useGreen?: boolean;
    value?: string;
  }
): CellRendererStyles => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  const baseStyles = {
    root: {
      display: 'flex',
      alignItems: 'center',
      height: '100%',
      ...(type === 'checkbox' && {
        justifyContent: 'center',
        width: '100%',
      }),
      ...(type === 'sentiment' || type === 'flag' ? { justifyContent: 'center' } : {}),
    },
  };

  if (type === 'price') {
    return {
      ...baseStyles,
      root: {
        ...baseStyles.root,
        ...commonStyles.flexRowGap(1),
        ...commonStyles.flexAlignCenter,
      },
      iconColor: props?.isPositive ? themeColors.green : themeColors.red,
      textColor: props?.isPositive ? ('greenText' as const) : ('redText' as const),
    } as CellRendererStyles;
  }

  if (type === 'sentiment') {
    return {
      ...baseStyles,
      sentimentBadge: {
        backgroundColor: 'transparent',
        color: props?.useGreen ? themeColors.gainColor : themeColors.neutralFill,
        ...commonStyles.paddingX(1),
        ...commonStyles.paddingY(0.5),
        ...commonStyles.borderRadius(0.5),
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: theme.typography.button.fontWeight,
        fontSize: theme.typography.body2.fontSize,
        fontFamily: theme.typography.fontFamily,
        border: `1px solid ${props?.useGreen ? themeColors.gainColor : themeColors.neutralFill}`,
      },
    } as CellRendererStyles;
  }

  if (type === 'flag') {
    return {
      ...baseStyles,
      flagChip: {
        backgroundColor: 'transparent',
        border: `1px solid ${themeColors.flagFill}`,
        color: themeColors.flagFill,
        ...commonStyles.borderRadius(0.5),
        minWidth: 160,
        maxWidth: 260,
        ...commonStyles.flexRowGap(1),
        ...commonStyles.flexAlignCenter,
        justifyContent: 'center',
        ...commonStyles.paddingX(1.5),
        ...commonStyles.paddingY(0.5),
      },
      textOverflow: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      },
    } as CellRendererStyles;
  }

  if (type === 'checkbox') {
    return {
      ...baseStyles,
      checkboxBox: {
        width: theme.spacing(2.5),
        height: theme.spacing(2.5),
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
        ...commonStyles.borderRadius(0.5),
        backgroundColor: props?.isSelected ? themeColors.green : 'transparent',
        borderColor: props?.isSelected
          ? themeColors.green
          : alpha(themeColors.white, 0.1),
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        '&:hover': {
          borderColor: alpha(themeColors.white, 0.2),
        },
      },
      checkmark: {
        width: theme.spacing(1.5),
        height: theme.spacing(1.5),
        borderLeft: `2px solid ${themeColors.white}`,
        borderBottom: `2px solid ${themeColors.white}`,
        transform: 'rotate(-45deg)',
        opacity: props?.isSelected ? 1 : 0,
      },
    } as CellRendererStyles;
  }

  if (type === 'volume') {
    const textColor =
      props?.value === 'Low'
        ? themeColors.green
        : props?.value === 'Medium'
        ? themeColors.warning
        : themeColors.red;

    return {
      ...baseStyles,
      text: {
        color: textColor,
      },
    } as CellRendererStyles;
  }

  // Default case - return volume type structure for type safety
  return {
    ...baseStyles,
    text: {
      color: themeColors.white,
    },
  } as CellRendererStyles;
};

export const getSentimentTypographyStyles = (theme: Theme) => ({
  fontWeight: theme.typography.button.fontWeight as number,
  fontSize: theme.typography.body2.fontSize as string,
  fontFamily: theme.typography.fontFamily,
  color: 'inherit',
});

export const getFlagTypographyStyles = (
  theme: Theme,
  textOverflow: Record<string, unknown>
) => ({
  fontWeight: theme.typography.button.fontWeight as number,
  fontSize: theme.typography.body2.fontSize as string,
  fontFamily: theme.typography.fontFamily,
  color: themeColors.flagFill,
  ...textOverflow,
});
