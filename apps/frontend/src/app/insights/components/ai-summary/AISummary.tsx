import { Box, Typography, IconButton, useTheme, alpha } from '@mui/material';
import {
  COMPONENT_COLORS,
  COMPONENT_LABELS,
  COMPONENT_ICONS,
} from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { aiSummaryText } from '../../mock-data/ai-summary';
import Icon from '@mdi/react';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

const useAISummaryStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.backgroundColor(themeColors.black),
      width: '100%',
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
    },
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(2),
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize || '16px',
      fontWeight: theme.typography.h6.fontWeight || 600,
      lineHeight: 1.5,
    },
    copyButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    },
    content: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.6,
    },
  };
};

const AISummary = () => {
  const styles = useAISummaryStyles();

  const handleCopy = () => {
    navigator.clipboard.writeText(aiSummaryText);
    // You can add a toast notification here if needed
  };

  return (
    <CardLayout variant="black" sx={styles.container}>
      <Box sx={styles.header}>
        <Typography variant="h6" sx={styles.title}>
          {COMPONENT_LABELS.AI_SUMMARY}
        </Typography>
        <IconButton onClick={handleCopy} sx={styles.copyButton} size="small">
          <Icon
            path={COMPONENT_ICONS.COPY}
            size={1}
            color={themeColors.white}
          />
        </IconButton>
      </Box>
      <Typography variant="body2" sx={styles.content}>
        {aiSummaryText}
      </Typography>
    </CardLayout>
  );
};

export default AISummary;
