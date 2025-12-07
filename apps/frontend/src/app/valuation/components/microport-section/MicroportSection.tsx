import { Box, Typography, Button } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { COMPONENT_LABELS } from '../../utils/constants';
import { useMicroportSectionStyles } from './MicroportSection.styles';

const MicroportSection = () => {
  const styles = useMicroportSectionStyles();

  const leftComponent = (
    <Box sx={styles.leftSection}>
      <Box sx={styles.iconContainer}>
        <Box sx={styles.iconCircle}>
          <Box sx={styles.iconDiamond} />
        </Box>
      </Box>
      <Box sx={styles.companyInfo}>
        <Typography variant="h2" sx={styles.companyName}>
          {COMPONENT_LABELS.MICROPORT}
        </Typography>
        <Box sx={styles.stockPerformance}>
          <Typography variant="caption" sx={styles.stockValue}>+2.24</Typography>
          <Typography variant="caption" sx={styles.stockPercentage}>+0.26%</Typography>
        </Box>
      </Box>
    </Box>
  );

  const rightComponent = (
    <Box sx={styles.rightSection}>
      <Button sx={styles.earningsButton}>{COMPONENT_LABELS.EARNINGS}</Button>
      <Button sx={styles.cashFlowButton}>{COMPONENT_LABELS.CASH_FLOW}</Button>
    </Box>
  );

  return (
    <CardLayout variant="grey" marginBottom={3} sx={styles.container}>
      <SectionHeader
        leftComponent={leftComponent}
        rightComponent={rightComponent}
      />
    </CardLayout>
  );
};

export default MicroportSection;
