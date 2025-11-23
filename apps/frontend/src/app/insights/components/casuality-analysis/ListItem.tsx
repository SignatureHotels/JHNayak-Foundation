import React from 'react';
import { Box, Typography, useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { formatShortDate } from '../../../../utils';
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
      width: theme.spacing(0.75),
      height: theme.spacing(0.75),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(themeColors.white),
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
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.4,
      ...commonStyles.mb(0.5),
    },
    itemDateTime: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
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

