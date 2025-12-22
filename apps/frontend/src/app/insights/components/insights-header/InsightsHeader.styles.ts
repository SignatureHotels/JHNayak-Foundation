import { useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS } from '../../utils/constants';

export const useInsightsHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingY(2),
      ...commonStyles.paddingX(3),
      ...commonStyles.mb(0.5),
      position: 'relative' as const,
      zIndex: 100, // Lower z-index to ensure it scrolls under the Navbar (zIndex 1100)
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
    titleContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1.5),
    },
    title: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="h5"
      lineHeight: 1.25,
    },
    stockId: {
      color: themeColors.lightBlue,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      opacity: 0.8,
    },
    rightSection: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      // flex: 1, // Removed to allow rightWrapper to control flex
      maxWidth: theme.spacing(50),
      width: '100%', // Ensure it takes width inside wrapper
      justifyContent: 'flex-end',
    },
  };
};

