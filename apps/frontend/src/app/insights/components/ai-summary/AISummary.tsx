import { Box, Typography, IconButton, useTheme } from '@mui/material';
import {
  ComponentColors,
  ComponentLabels,
  ComponentIcons,
  FontSizes,
  FontWeights,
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
      ...commonStyles.backgroundColor(ComponentColors.BG_BLACK),
      width: '100%',
      padding: theme.spacing(2),
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(2),
    },
    title: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: FontSizes.COMPANY_NAME,
      fontWeight: FontWeights.MEDIUM,
    },
    copyButton: {
      color: ComponentColors.TEXT_WHITE,
      padding: theme.spacing(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(ComponentColors.BG_GREY1),
      },
    },
    content: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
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
        <Typography variant="h6" color="whiteText" sx={styles.title}>
          {ComponentLabels.AI_SUMMARY}
        </Typography>
        <IconButton onClick={handleCopy} sx={styles.copyButton} size="small">
          <Icon path={ComponentIcons.COPY} size={1} color={themeColors.white} />
        </IconButton>
      </Box>
      <Typography variant="body2" color="whiteText" sx={styles.content}>
        {aiSummaryText}
      </Typography>
    </CardLayout>
  );
};

export default AISummary;
