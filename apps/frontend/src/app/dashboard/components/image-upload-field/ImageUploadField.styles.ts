import { useTheme } from '@mui/material';
import { themeColors } from '@jhnayak-workspace/frontend/theme/palette';
import {
  fontFamilies,
  useCommonStyles,
} from '@jhnayak-workspace/frontend/assets/styles/commonStyles';

export const useImageUploadFieldStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      ...commonStyles.flexColumnGap(1),
    },
    label: {
      fontFamily: fontFamilies.label,
      fontSize: '0.8125rem',
      fontWeight: 500,
      color: themeColors.primary,
    },
    helper: {
      fontFamily: fontFamilies.body,
      fontSize: '0.75rem',
      color: themeColors.neutralMid,
      mt: -0.5,
    },
    dropzone: {
      position: 'relative' as const,
      borderRadius: 2,
      border: `1.5px dashed ${themeColors.neutralLighter}`,
      backgroundColor: themeColors.pageBackground,
      overflow: 'hidden',
      cursor: 'pointer',
      transition: 'border-color 0.2s ease, background-color 0.2s ease',
      minHeight: 180,
      display: 'flex',
      flexDirection: 'column' as const,
      '&:hover': {
        borderColor: themeColors.primaryLight,
        backgroundColor: themeColors.primaryPale,
      },
    },
    dropzoneActive: {
      borderColor: themeColors.secondary,
      backgroundColor: themeColors.secondaryPale,
    },
    preview: {
      width: '100%',
      maxHeight: 220,
      objectFit: 'cover' as const,
      display: 'block',
      cursor: 'default',
    },
    emptyState: {
      flex: 1,
      ...commonStyles.flexColumnGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyCenter,
      py: 5,
      px: 2,
    },
    emptyText: {
      fontFamily: fontFamilies.body,
      fontSize: '0.8125rem',
      color: themeColors.neutralMid,
      textAlign: 'center' as const,
    },
    actions: {
      position: 'absolute' as const,
      right: theme.spacing(1.5),
      bottom: theme.spacing(1.5),
    },
    uploadButton: {
      backgroundColor: themeColors.white,
      color: themeColors.primary,
      border: `1px solid ${themeColors.primary}`,
      borderRadius: 2,
      px: 1.5,
      py: 0.75,
      fontFamily: fontFamilies.label,
      fontWeight: 600,
      fontSize: '0.7rem',
      letterSpacing: '0.04em',
      textTransform: 'uppercase' as const,
      boxShadow: '0 4px 12px rgba(27, 67, 50, 0.12)',
      '&:hover': {
        backgroundColor: themeColors.primaryPale,
      },
    },
    urlRow: {
      ...commonStyles.flexColumnGap(0.75),
      mt: 0.5,
    },
    urlLabel: {
      fontFamily: fontFamilies.label,
      fontSize: '0.75rem',
      color: themeColors.neutralMid,
    },
    urlInput: {
      width: '100%',
      boxSizing: 'border-box' as const,
      padding: '10px 14px',
      borderRadius: '10px',
      border: `1px solid ${themeColors.neutralLighter}`,
      background: themeColors.white,
      color: themeColors.neutral,
      fontFamily: fontFamilies.body,
      fontSize: '0.8125rem',
      outline: 'none',
      '&:focus': {
        borderColor: themeColors.primaryLight,
        boxShadow: `0 0 0 3px ${themeColors.primaryPale}`,
      },
    },
  };
};
