import { Box, Typography, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useWordCloudHeaderStyles } from './WordCloud.styles';

interface WordCloudHeaderProps {
  onCopy: () => void;
}

const WordCloudHeader = ({ onCopy }: WordCloudHeaderProps) => {
  const styles = useWordCloudHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Typography variant="h6" sx={styles.headerTitle}>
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
