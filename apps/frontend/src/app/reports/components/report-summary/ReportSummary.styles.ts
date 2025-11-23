import { alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useReportSummaryStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      minHeight: '400px',
      ...commonStyles.flexColumnGap(0),
    },
    content: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-start',
      width: '100%',
      flex: 1,
      overflow: 'auto',
      ...commonStyles.padding(2),
    },
    imageContainer: {
      width: '80%',
      maxWidth: '900px',
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      backgroundColor: alpha(themeColors.white, 0.02),
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.padding(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    image: {
      width: '100%',
      height: 'auto',
      objectFit: 'contain',
      display: 'block',
    },
  };
};

