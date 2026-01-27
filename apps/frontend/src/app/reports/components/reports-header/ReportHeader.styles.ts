import { useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useReportHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(3),
      position: 'relative' as const,
      zIndex: 100,
    },
    headerContent: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
    },
    leftWrapper: {
      flex: 1,
      display: 'flex',
      justifyContent: 'flex-start',
      alignItems: 'center',
    },
    centerWrapper: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    },
    rightWrapper: {
      flex: 1,
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
    },
    title: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.h4.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h4.fontWeight as number,
      lineHeight: 1.25,
    },
    rightSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      justifyContent: 'flex-end',
    },
    searchFieldWrapper: {
      minWidth: theme.spacing(35),
      maxWidth: theme.spacing(43.75),
    },
    generateButton: {
      background: COMPONENT_COLORS.GRADIENT_PRIMARY,
      color: themeColors.white,
      textTransform: 'none',
      fontWeight: 600,
      fontSize: '0.875rem',
      padding: '6px 16px',
      borderRadius: '20px',
      marginLeft: theme.spacing(2),
      '&:hover': {
        background: COMPONENT_COLORS.GRADIENT_PRIMARY,
        opacity: 0.9,
      },
      '&.Mui-disabled': {
        background: COMPONENT_COLORS.BG_DISABLED,
        color: themeColors.white,
      },
    },
  };
};

