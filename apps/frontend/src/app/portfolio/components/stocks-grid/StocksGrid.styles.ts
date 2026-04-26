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
    headerActions: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    compareButton: {
      '& .MuiSvgIcon-root': {
        color: themeColors.textSecondary,
      },
    },
    gridContainer: {
      width: '100%',
    },
    tickerCell: {
      ...commonStyles.paddingX(1),
    },
    tickerHeader: {
      ...commonStyles.paddingX(1),
      textAlign: 'center' as const,
    },
    companyCell: {
      ...commonStyles.paddingX(1.5),
    },
    companyHeader: {
      ...commonStyles.paddingX(1.5),
      textAlign: 'center' as const,
    },
    companyLink: {
      color: themeColors.white,
      cursor: 'pointer',
      textDecoration: 'none',
      '&:hover': {
        color: themeColors.lightBlue,
        textDecoration: 'underline',
      },
      transition: 'color 0.2s ease, text-decoration 0.2s ease',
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
      ...commonStyles.paddingX(1),
      textAlign: 'left' as const,
    },
    flagHeader: {
      ...commonStyles.paddingX(1.2),
      textAlign: 'left' as const,
    },
    gridContainerStyle: {
      height: '618px',
      width: '100%',
    },
    agGridCustomStyles: `
      & .ag-body-viewport {
        -ms-overflow-style: none;
        scrollbar-width: none;
        &::-webkit-scrollbar {
          display: none;
        }
      }
      & .priority-low {
        background-color: ${alpha(themeColors.warning, 0.12)} !important;
        &:hover {
          background-color: ${alpha(themeColors.warning, 0.2)} !important;
        }
      }
      & .priority-medium {
        background-color: ${alpha(themeColors.flagFill, 0.2)} !important;
        &:hover {
          background-color: ${alpha(themeColors.flagFill, 0.3)} !important;
        }
      }
      & .priority-high {
        background-color: ${alpha(themeColors.lightBlue, 0.25)} !important;
        &:hover {
          background-color: ${alpha(themeColors.lightBlue, 0.35)} !important;
        }
      }
    `,
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: theme.spacing(62.5), // 500px = 62.5 * 8px
    },
    errorContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: theme.spacing(62.5), // 500px = 62.5 * 8px
    },
    editableQuantityContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(0.5),
      height: '100%',
      width: '100%',
    },
    editableQuantityInput: {
      '& .MuiOutlinedInput-root': {
        backgroundColor: alpha(themeColors.grey2, 0.5),
        border: `1px solid ${alpha(themeColors.lightBlue, 0.5)}`,
        borderRadius: theme.spacing(0.5),
        '& fieldset': {
          border: 'none',
        },
        '&:hover fieldset': {
          border: 'none',
        },
        '&.Mui-focused fieldset': {
          border: 'none',
        },
        '& input': {
          color: themeColors.white,
          textAlign: 'right',
          padding: theme.spacing(0.5, 1),
          fontSize: theme.typography.body2.fontSize,
        },
      },
    },
    editableQuantityLoader: {
      color: themeColors.lightBlue,
    },
    editableQuantityDisplay: {
      cursor: 'pointer',
      padding: theme.spacing(0.5, 1),
      borderRadius: theme.spacing(0.5),
      transition: 'background-color 0.2s ease',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
      },
    },
    paginationContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
      marginRight: theme.spacing(2),
    },
    paginationButton: {
      color: themeColors.white,
      borderColor: alpha(themeColors.white, 0.2),
      textTransform: 'none' as const,
      minWidth: 'auto',
      padding: theme.spacing(0.5, 1),
      '&:hover': {
        borderColor: themeColors.lightBlue,
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
      },
      '&.Mui-disabled': {
        color: alpha(themeColors.white, 0.3),
        borderColor: alpha(themeColors.white, 0.1),
      },
    },
    paginationText: {
      color: themeColors.textSecondary,
      userSelect: 'none' as const,
      marginRight: theme.spacing(1),
    },
  };
};

type CellRendererStyleType = 'price' | 'sentiment' | 'flag' | 'checkbox' | 'volume' | 'action' | 'priority';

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
  }
  | {
    root: Record<string, unknown>;
  };

export const useCellRendererStyles = (
  type: CellRendererStyleType,
  props?: {
    isPositive?: boolean;
    isSelected?: boolean;
    useGreen?: boolean;
    value?: string;
    sentimentValue?: number;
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
      ...(type === 'sentiment' ? { justifyContent: 'center' } : {}),
      ...(type === 'flag' ? { justifyContent: 'flex-start' } : {}),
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
    const sentimentValue = props?.sentimentValue ?? 0;

    // Calculate color intensity based on sentiment value
    // Only use red and green colors - no neutral blue
    // For negative: lighter red (less negative) to darker red (more negative)
    // For positive: lighter green (less positive) to darker green (more positive)
    // For zero: use lightest green (treat as neutral-positive)
    let color: string;
    let borderColor: string;

    if (sentimentValue <= 0) {
      // Negative values and zero: use red gradient
      // Map from -1.0 (darkest red) to 0 (lightest red)
      const intensity = Math.min(Math.abs(sentimentValue), 1.0); // Clamp to 0-1
      const alphaValue = 0.3 + intensity * 0.7; // Range from 0.3 (light) to 1.0 (dark)
      color = alpha(themeColors.red, alphaValue);
      borderColor = alpha(themeColors.red, alphaValue);
    } else {
      // Positive values: use green gradient
      // Map from 0 (lightest green) to 1.0+ (darkest green)
      const intensity = Math.min(sentimentValue, 1.0); // Clamp to 0-1
      const alphaValue = 0.3 + intensity * 0.7; // Range from 0.3 (light) to 1.0 (dark)
      color = alpha(themeColors.green, alphaValue);
      borderColor = alpha(themeColors.green, alphaValue);
    }

    return {
      ...baseStyles,
      sentimentBadge: {
        backgroundColor: 'transparent',
        color: color,
        ...commonStyles.paddingX(1),
        ...commonStyles.paddingY(0.5),
        ...commonStyles.borderRadius(0.5),
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
        border: `1px solid ${borderColor}`,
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
        cursor: 'pointer',
        transition: 'border-color 0.2s ease, background-color 0.2s ease',
        '&:hover': {
          borderColor: alpha(themeColors.flagFill, 0.8),
          backgroundColor: alpha(themeColors.flagFill, 0.1),
        },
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

  if (type === 'priority') {
    return {
      ...baseStyles,
      root: {
        ...baseStyles.root,
        justifyContent: 'center',
        cursor: 'pointer',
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

// Typography styles for sentiment and flag cells
export const getSentimentTypographyStyles = () => ({
  color: 'inherit',
  fontWeight: 'inherit',
});

export const getFlagTypographyStyles = (
  textOverflow: Record<string, unknown>
) => ({
  color: themeColors.flagFill,
  ...textOverflow,
});

export const getTooltipStyles = (theme: Theme) => ({
  backgroundColor: themeColors.black,
  color: themeColors.white,
  border: `1px solid ${themeColors.flagFill}`,
  fontSize: theme.typography.body2.fontSize,
  padding: theme.spacing(1, 1.5),
  maxWidth: 'min(400px, calc(100vw - 32px))',
  whiteSpace: 'normal',
  wordBreak: 'break-word',
  boxSizing: 'border-box',
});

export const getTooltipArrowStyles = () => ({
  color: themeColors.flagFill,
});

export const getTooltipPopperStyles = () => ({
  style: {
    maxWidth: 'min(400px, calc(100vw - 32px))',
  },
});

export const useFilterStocksStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      position: 'relative' as const,
      display: 'inline-block',
    },
    filterButton: {
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      minWidth: 'auto',
      textTransform: 'none' as const,
      fontWeight: theme.typography.fontWeightMedium,
    },
    chevronIcon: (isOpen: boolean) => ({
      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
      transition: 'transform 0.2s ease',
    }),
    dropdown: {
      position: 'absolute' as const,
      top: '100%',
      right: 0,
      marginTop: theme.spacing(1),
      zIndex: 1000,
      minWidth: 400,
      maxWidth: 'calc(100vw - 32px)',
    },
    dropdownContent: {
      width: '100%',
      boxShadow: `0 4px 12px ${alpha(themeColors.black, 0.3)}`,
    },
    section: {
      ...commonStyles.mb(2),
      '&:last-of-type': {
        marginBottom: 0,
      },
    },
    sectionTitle: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      // Only keep color and spacing here
      ...commonStyles.mb(1.5),
    },
    optionsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: theme.spacing(1),
    },
    optionItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    checkbox: {
      padding: theme.spacing(0.5),
      color: themeColors.white,
      '&.Mui-checked': {
        color: themeColors.green,
      },
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
    },
    optionLabel: {
      color: themeColors.white,
      // fontSize handled by Typography variant="body2"
      // Only keep color here
    },
    divider: {
      height: 1,
      backgroundColor: alpha(themeColors.white, 0.1),
      ...commonStyles.my(2),
    },
    resetContainer: {
      display: 'flex',
      justifyContent: 'flex-end',
      ...commonStyles.mt(2),
      ...commonStyles.paddingTop(2),
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    resetButton: {
      color: themeColors.white,
      textTransform: 'none' as const,
      padding: theme.spacing(0.5, 1.5),
      minWidth: 'auto',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
    },
  };
};
