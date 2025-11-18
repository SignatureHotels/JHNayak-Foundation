import { Box, Typography, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { useTheme } from '@mui/material';
import {
  ComponentIcons,
  ComponentLabels,
  ComponentColors,
} from '../../utils/constants';

interface WordCloudHeaderProps {
  onCopy: () => void;
}

const useWordCloudHeaderStyles = () => {
  const theme = useTheme();

  return {
    header: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: theme.spacing(2, 3),
    },
    headerTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    copyButton: {
      color: ComponentColors.TEXT_WHITE,
      padding: theme.spacing(0.5),
      '&:hover': {
        backgroundColor: ComponentColors.BG_GREY1,
      },
    },
  };
};

const WordCloudHeader = ({ onCopy }: WordCloudHeaderProps) => {
  const styles = useWordCloudHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Typography sx={styles.headerTitle}>
        {ComponentLabels.WORD_CLOUD}
      </Typography>
      <IconButton sx={styles.copyButton} onClick={onCopy} size="small">
        <Icon
          path={ComponentIcons.COPY}
          size={0.9}
          color={ComponentColors.TEXT_WHITE}
        />
      </IconButton>
    </Box>
  );
};

export default WordCloudHeader;

