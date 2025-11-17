import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import {
  ComponentColors,
  FontSizes,
  FontWeights,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { EventItem } from '../../utils/types';

const useListItemStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    listItem: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignStart,
      width: '100%',
    },
    bullet: {
      width: '6px',
      height: '6px',
      borderRadius: '50%',
      ...commonStyles.backgroundColor(ComponentColors.TEXT_WHITE),
      ...commonStyles.mt(0.75),
      flexShrink: 0,
    },
    itemContent: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minWidth: 0,
      position: 'relative',
    },
    itemTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
      lineHeight: 1.4,
      ...commonStyles.mb(0.5),
    },
    itemDateTime: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
      alignSelf: 'flex-end',
      textAlign: 'right',
    },
  };
};

interface ListItemProps {
  item: EventItem;
}

const ListItem: React.FC<ListItemProps> = ({ item }) => {
  const styles = useListItemStyles();

  return (
    <Box sx={styles.listItem}>
      <Box sx={styles.bullet} />
      <Box sx={styles.itemContent}>
        <Typography variant="body2" color="whiteText" sx={styles.itemTitle}>
          {item.title}
        </Typography>
        <Typography variant="body2" color="whiteText" sx={styles.itemDateTime}>
          {item.date} {item.time}
        </Typography>
      </Box>
    </Box>
  );
};

export default ListItem;

