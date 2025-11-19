import React from 'react';
import { Box, useTheme } from '@mui/material';
import { ComponentColors, ComponentLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { SectionHeader } from '../../../../components/section-header';
import { DriverAnalysisItem } from '../../utils/types';
import ListItem from './ListItem';

const useDriverAnalysisCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    rightCard: {
      flex: 1,
      ...commonStyles.backgroundColor(ComponentColors.BG_GREY1),
      minHeight: 0,
      ...commonStyles.flexColumnGap(0),
      padding: theme.spacing(2),
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    listContainer: {
      ...commonStyles.flexColumnGap(1.5),
    },
  };
};

interface DriverAnalysisCardProps {
  items: DriverAnalysisItem[];
}

const DriverAnalysisCard: React.FC<DriverAnalysisCardProps> = ({ items }) => {
  const styles = useDriverAnalysisCardStyles();

  return (
    <CardLayout variant="black" sx={styles.rightCard}>
      <SectionHeader title={ComponentLabels.DRIVER_ANALYSIS} innerHeader />
      <Box sx={styles.listContainer}>
        {items.map((item) => (
          <ListItem key={item.id} item={item} />
        ))}
      </Box>
    </CardLayout>
  );
};

export default DriverAnalysisCard;

