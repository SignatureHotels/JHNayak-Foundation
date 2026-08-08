import { useTheme } from '@mui/material';
import { themeColors } from '../../../../../theme/palette';
import {
  fontFamilies,
  useCommonStyles,
} from '../../../../../assets/styles/commonStyles';

export const useStoriesEditorStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  const inputBase = {
    width: '100%',
    boxSizing: 'border-box' as const,
    borderRadius: '10px',
    border: `1px solid ${themeColors.neutralLighter}`,
    background: themeColors.pageBackground,
    color: themeColors.neutral,
    fontFamily: fontFamilies.body,
    fontSize: '0.875rem',
    outline: 'none',
    '&:focus': {
      borderColor: themeColors.primaryLight,
      boxShadow: `0 0 0 3px ${themeColors.primaryPale}`,
    },
  };

  return {
    editorRoot: {
      maxWidth: 1180,
    },
    categoryGrid: {
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
      gap: theme.spacing(1.5),
    },
    categoryRow: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr) auto',
      gap: theme.spacing(1),
      alignItems: 'end',
      p: 1.5,
      borderRadius: 2,
      backgroundColor: themeColors.pageBackground,
      border: `1px solid ${themeColors.neutralPale}`,
    },
    controls: {
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 300px' },
      gap: theme.spacing(2),
      alignItems: 'stretch',
      p: 1.5,
      borderRadius: 2,
      border: `1px solid ${themeColors.neutralPale}`,
      backgroundColor: themeColors.pageBackground,
    },
    tabs: {
      display: 'flex',
      alignContent: 'flex-start',
      alignItems: 'center',
      flexWrap: 'wrap' as const,
      gap: theme.spacing(1),
      minWidth: 0,
    },
    tab: {
      borderRadius: 999,
      px: 1.5,
      py: 0.9,
      minHeight: 38,
      minWidth: 'auto',
      backgroundColor: themeColors.white,
      color: themeColors.neutral,
      border: `1px solid ${themeColors.neutralPale}`,
      fontFamily: fontFamilies.label,
      fontWeight: 700,
      fontSize: '0.75rem',
      textTransform: 'none' as const,
      gap: theme.spacing(0.75),
      '&:hover': {
        backgroundColor: themeColors.primaryPale,
        borderColor: themeColors.primaryLight,
      },
    },
    tabActive: {
      backgroundColor: themeColors.primary,
      color: themeColors.white,
      borderColor: themeColors.primary,
      '&:hover': {
        backgroundColor: themeColors.primary,
      },
    },
    countBadge: {
      minWidth: 22,
      height: 22,
      px: 0.75,
      borderRadius: 999,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.22)',
      color: 'inherit',
      fontSize: '0.7rem',
      lineHeight: 1,
    },
    addPanel: {
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', sm: '1fr auto', lg: '1fr' },
      gap: theme.spacing(1.25),
      alignItems: 'end',
      p: 1.5,
      borderRadius: 2,
      backgroundColor: themeColors.white,
      border: `1px solid ${themeColors.neutralPale}`,
    },
    selectInput: {
      ...inputBase,
      height: 44,
      padding: '0 12px',
    },
    editorInput: {
      ...inputBase,
      padding: '11px 14px',
    },
    editorTextarea: {
      ...inputBase,
      minHeight: 132,
      padding: '11px 14px',
      resize: 'vertical' as const,
      lineHeight: 1.55,
    },
    storyScroll: {
      ...commonStyles.flexColumnGap(1.5),
      maxHeight: { xs: 760, md: 820 },
      overflowY: 'auto' as const,
      pr: { xs: 0, md: 1 },
      scrollbarWidth: 'thin' as const,
      scrollbarColor: `${themeColors.primaryLight} ${themeColors.pageBackground}`,
      '&::-webkit-scrollbar': {
        width: 8,
      },
      '&::-webkit-scrollbar-track': {
        backgroundColor: themeColors.pageBackground,
        borderRadius: 999,
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: themeColors.primaryLight,
        borderRadius: 999,
      },
    },
    storyCard: {
      ...commonStyles.flexColumnGap(2),
      p: { xs: 2, md: 2.5 },
      borderRadius: 2,
      backgroundColor: themeColors.white,
      border: `1px solid ${themeColors.neutralPale}`,
      boxShadow: '0 8px 24px rgba(27, 67, 50, 0.05)',
    },
    storyCardHeader: {
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: theme.spacing(1.5),
      pb: 1.5,
      borderBottom: `1px solid ${themeColors.neutralPale}`,
    },
    headerActions: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
      flexWrap: 'wrap' as const,
      justifyContent: 'flex-end',
    },
    storyCardEyebrow: {
      fontFamily: fontFamilies.label,
      fontSize: '0.72rem',
      fontWeight: 700,
      letterSpacing: '0.08em',
      textTransform: 'uppercase' as const,
      color: themeColors.primaryLight,
      m: 0,
    },
    storyCardTitle: {
      fontFamily: fontFamilies.headline,
      fontSize: { xs: '1.25rem', md: '1.45rem' },
      fontWeight: 600,
      lineHeight: 1.2,
      color: themeColors.primary,
      m: 0,
      mt: 0.35,
    },
    storyCardGrid: {
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.35fr) 320px' },
      gap: theme.spacing(2),
      alignItems: 'start',
    },
    storyCopy: {
      ...commonStyles.flexColumnGap(1.5),
      minWidth: 0,
    },
    storyImage: {
      minWidth: 0,
      '& img': {
        maxHeight: 190,
      },
    },
    twoColumnGrid: {
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
      gap: theme.spacing(1.5),
    },
    featuredToggle: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: theme.spacing(0.75),
      fontFamily: fontFamilies.label,
      fontSize: '0.8125rem',
      fontWeight: 700,
      color: themeColors.primary,
    },
    empty: {
      ...commonStyles.flexColumnGap(1),
      p: 3,
      borderRadius: 2,
      backgroundColor: themeColors.pageBackground,
      border: `1px dashed ${themeColors.neutralLighter}`,
      color: themeColors.neutralMid,
      fontFamily: fontFamilies.body,
      textAlign: 'center' as const,
    },
    helper: {
      fontFamily: fontFamilies.body,
      color: themeColors.neutralMid,
      fontSize: '0.875rem',
      lineHeight: 1.5,
      m: 0,
    },
  };
};
