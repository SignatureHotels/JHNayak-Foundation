import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { useTheme } from '@mui/material';
import { ComponentIcons, ComponentLabels, ComponentColors } from '../../utils/constants';

interface ActiveChartBoxHeaderProps {
  totalComments: number;
}

const useActiveChartBoxHeaderStyles = () => {
  const theme = useTheme();

  return {
    header: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: theme.spacing(1.5, 2),
      borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    headerLeft: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    headerTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    headerRight: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    commentsCount: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '12px',
      fontWeight: 400,
    },
    separator: {
      width: '1px',
      height: '12px',
      backgroundColor: ComponentColors.BORDER_DEFAULT,
    },
  };
};

const ActiveChartBoxHeader = ({ totalComments }: ActiveChartBoxHeaderProps) => {
  const styles = useActiveChartBoxHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Box sx={styles.headerLeft}>
        <Icon
          path={ComponentIcons.CHAT}
          size={1}
          color={ComponentColors.TEXT_WHITE}
        />
        <Typography sx={styles.headerTitle}>
          {ComponentLabels.ACTIVE_CHATBOX}
        </Typography>
      </Box>
      <Box sx={styles.headerRight}>
        <Typography sx={styles.commentsCount}>
          {totalComments} {ComponentLabels.COMMENTS}
        </Typography>
        <Box sx={styles.separator} />
      </Box>
    </Box>
  );
};

export default ActiveChartBoxHeader;

