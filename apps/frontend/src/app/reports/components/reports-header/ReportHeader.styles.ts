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
    },
    title: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="h5"
      lineHeight: 1.25,
    },
    rightSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
      marginLeft: 'auto',
    },
    searchFieldWrapper: {
      minWidth: theme.spacing(35), // 280px
      maxWidth: theme.spacing(43.75), // 350px
    },
  };
};

