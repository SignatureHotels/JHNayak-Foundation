import { Box, Typography, useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface PointItemProps {
  point: string;
}

const usePointItemStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    pointItem: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(1.5),
      alignItems: 'flex-start',
    },
    bullet: {
      width: '6px',
      height: '6px',
      borderRadius: '50%',
      backgroundColor: ComponentColors.TEXT_WHITE,
      ...commonStyles.mt(1),
      flexShrink: 0,
    },
    pointText: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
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

