import React from 'react';
import { Box } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { DriverAnalysisItem } from '../../utils/types';
import { ListItem } from './';
import { useDriverAnalysisCardStyles } from './DriverAnalysisCard.styles';

interface DriverAnalysisCardProps {
  items: DriverAnalysisItem[];
}

const DriverAnalysisCard: React.FC<DriverAnalysisCardProps> = ({ items }) => {
  const styles = useDriverAnalysisCardStyles();

  return (
    <CardLayout variant="black" sx={styles.rightCard}>
      <SectionHeader title={COMPONENT_LABELS.DRIVER_ANALYSIS} innerHeader />
      <Box sx={styles.listContainer}>
        {items.map((item) => (
          <ListItem key={item.id} item={item} />
        ))}
      </Box>
    </CardLayout>
  );
};

export default DriverAnalysisCard;

