import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useDigitalTwinPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.backgroundColor(themeColors.grey1),
      display: 'flex',
      flexDirection: 'column' as const,
      // Grow naturally so layout footer is pushed below the content.
      height: 'auto',
      maxHeight: 'none',
      minHeight: theme.spacing(90),
      paddingTop: theme.spacing(1),
      paddingBottom: theme.spacing(1),
      paddingLeft: theme.spacing(1),
      paddingRight: theme.spacing(1),
      overflowX: 'hidden' as const,
      boxSizing: 'border-box' as const,
      width: '100%',
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      flex: 1,
      minHeight: 0,
      overflow: 'visible',
      paddingTop: theme.spacing(1),
      display: 'flex',
      flexDirection: 'column' as const,
    },
    pageContentWrapper: {
      ...commonStyles.flexColumnGap(1.5),
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      flex: 1,
      minHeight: 0,
      overflow: 'visible',
      display: 'flex',
      flexDirection: 'column' as const,
    },
    headerWrapper: {
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      flexShrink: 0,
    },
    toolbarWrapper: {
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      flexShrink: 0,
    },
    mainContentWrapper: (isOpen: boolean) => ({
      display: 'grid',
      gridTemplateColumns: isOpen
        ? 'minmax(0, 1fr) minmax(280px, 0.34fr)'
        : 'minmax(0, 1fr)',
      gap: theme.spacing(1.5),
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      alignItems: 'stretch',
      flex: '1 0 auto',
      minHeight: theme.spacing(112),
      height: 'min(100vh, 1100px)',
      overflow: 'hidden',
    }),
    graphWrapper: {
      minWidth: 0,
      minHeight: 0,
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column' as const,
      boxSizing: 'border-box' as const,
      position: 'relative' as const,
    },
    detailsToggleButton: {
      position: 'absolute' as const,
      top: '50%',
      right: 0,
      transform: 'translateY(-50%)',
      zIndex: 20,
      backgroundColor: 'rgba(30,35,45,0.92)',
      border: `1px solid rgba(255,255,255,0.18)`,
      borderRight: 'none',
      borderRadius: '6px 0 0 6px',
      color: '#fff',
      width: 20,
      height: 40,
      padding: 0,
      '&:hover': {
        backgroundColor: 'rgba(56, 189, 248, 0.18)',
        color: '#38bdf8',
      },
    },
    detailsWrapper: {
      minWidth: 0,
      minHeight: 0,
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column' as const,
      boxSizing: 'border-box' as const,
    },
    evidenceWrapper: {
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      flexShrink: 0,
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column' as const,
    },
  };
};
