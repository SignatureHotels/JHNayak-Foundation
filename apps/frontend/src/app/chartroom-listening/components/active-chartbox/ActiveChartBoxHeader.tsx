import { Box, Typography, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
  COMPONENT_COLORS,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface ActiveChartBoxHeaderProps {
  totalComments: number;
}

const useActiveChartBoxHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(1.5, 2),
      borderBottom: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
    },
    headerLeft: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    headerTitle: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.h6.fontWeight || 600,
      lineHeight: 1.5,
    },
    headerRight: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    commentsCount: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.body2.fontSize || '12px',
      fontWeight: theme.typography.body2.fontWeight || 400,
    },
    separator: {
      width: '1px',
      height: theme.spacing(1.5),
      backgroundColor: COMPONENT_COLORS.BORDER_DEFAULT,
    },
  };
};

const ActiveChartBoxHeader = ({ totalComments }: ActiveChartBoxHeaderProps) => {
  const styles = useActiveChartBoxHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Box sx={styles.headerLeft}>
        <Icon path={COMPONENT_ICONS.CHAT} size={1} color={themeColors.white} />
        <Typography sx={styles.headerTitle}>
          {COMPONENT_LABELS.ACTIVE_CHATBOX}
        </Typography>
      </Box>
      <Box sx={styles.headerRight}>
        <Typography sx={styles.commentsCount}>
          {totalComments} {COMPONENT_LABELS.COMMENTS}
        </Typography>
        <Box sx={styles.separator} />
      </Box>
    </Box>
  );
};

export default ActiveChartBoxHeader;
