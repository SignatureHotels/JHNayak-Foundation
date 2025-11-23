import React from 'react';
import { Box, useTheme } from '@mui/material';
import { COMPONENT_COLORS, COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { SectionHeader } from '../../../../components/section-header';
import { DriverAnalysisItem } from '../../utils/types';
import ListItem from './ListItem';

const useDriverAnalysisCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    rightCard: {
      flex: 1,
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: 0,
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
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

