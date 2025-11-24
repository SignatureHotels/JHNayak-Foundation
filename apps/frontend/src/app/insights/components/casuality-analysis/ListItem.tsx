import React from 'react';
import { Box, Typography } from '@mui/material';
import { formatShortDate } from '../../../../utils';
import { EventItem } from '../../utils/types';
import { useListItemStyles } from './CasualityAnalysis.styles';

interface ListItemProps {
  item: EventItem;
}

const ListItem: React.FC<ListItemProps> = ({ item }) => {
  const styles = useListItemStyles();

  return (
    <Box sx={styles.listItem}>
      <Box sx={styles.bullet} />
      <Box sx={styles.itemContent}>
        <Typography variant="body2" sx={styles.itemTitle}>
          {item.title}
        </Typography>
        <Typography variant="body2" sx={styles.itemDateTime}>
          {formatShortDate(item.date)} {item.time}
        </Typography>
      </Box>
    </Box>
  );
};

export default ListItem;

