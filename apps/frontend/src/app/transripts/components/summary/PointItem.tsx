import { Box, Typography, useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface PointItemProps {
  point: string;
}

const usePointItemStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    pointItem: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignStart,
    },
    bullet: {
      width: theme.spacing(0.75),
      height: theme.spacing(0.75),
      borderRadius: '50%',
      backgroundColor: COMPONENT_COLORS.TEXT_WHITE,
      ...commonStyles.mt(1),
      flexShrink: 0,
    },
    pointText: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      lineHeight: 1.6,
      flex: 1,
    },
  };
};

const PointItem = ({ point }: PointItemProps) => {
  const styles = usePointItemStyles();

  return (
    <Box sx={styles.pointItem}>
      <Box sx={styles.bullet} />
      <Typography sx={styles.pointText}>{point}</Typography>
    </Box>
  );
};

export default PointItem;

