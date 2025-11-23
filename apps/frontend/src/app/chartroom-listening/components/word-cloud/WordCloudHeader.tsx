import { Box, Typography, IconButton, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface WordCloudHeaderProps {
  onCopy: () => void;
}

const useWordCloudHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(2, 3),
    },
    headerTitle: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize || '16px',
      fontWeight: theme.typography.h6.fontWeight || 600,
      lineHeight: 1.5,
    },
    copyButton: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    },
  };
};

const WordCloudHeader = ({ onCopy }: WordCloudHeaderProps) => {
  const styles = useWordCloudHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Typography sx={styles.headerTitle}>
        {COMPONENT_LABELS.WORD_CLOUD}
      </Typography>
      <IconButton sx={styles.copyButton} onClick={onCopy} size="small">
        <Icon
          path={COMPONENT_ICONS.COPY}
          size={0.9}
          color={themeColors.white}
        />
      </IconButton>
    </Box>
  );
};

export default WordCloudHeader;
