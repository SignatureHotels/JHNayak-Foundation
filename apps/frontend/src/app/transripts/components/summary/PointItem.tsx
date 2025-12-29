import { Box, Typography } from '@mui/material';
import { usePointItemStyles } from './Summary.styles';

interface PointItemProps {
  point: string;
}

const PointItem = ({ point }: PointItemProps) => {
  const styles = usePointItemStyles();

  return (
    <Box sx={styles.pointItem}>
      <Box data-print-bullet="true" sx={styles.bullet} />
      <Typography sx={styles.pointText}>{point}</Typography>
    </Box>
  );
};

export default PointItem;

