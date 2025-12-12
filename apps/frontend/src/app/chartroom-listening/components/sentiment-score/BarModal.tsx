import { Dialog, Button, Box } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { useSentimentChartStyles } from './SentimentScore.styles';
import { useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';

interface BarModalProps {
  open: boolean;
  onClose: () => void;
  onLike: () => void;
  onDislike: () => void;
  timestamp?: string;
}

const BarModal = ({ open, onClose, onLike, onDislike, timestamp }: BarModalProps) => {
  const styles = useSentimentChartStyles();
  const theme = useTheme();

  const handleLike = () => {
    onLike();
    onClose();
  };

  const handleDislike = () => {
    onDislike();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            backgroundColor: 'transparent',
            boxShadow: 'none',
          },
        },
      }}
    >
      <CardLayout
        variant="black"
        sx={{
          padding: theme.spacing(1.5),
          display: 'flex',
          flexDirection: 'row',
          gap: theme.spacing(1),
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Button
          onClick={handleLike}
          sx={{ ...styles.tooltipButton, color: themeColors.white }}
          variant="text"
          size="medium"
        >
          Likes
        </Button>
        <Button
          onClick={handleDislike}
          sx={{ ...styles.tooltipButton, color: themeColors.white }}
          variant="text"
          size="medium"
        >
          Dislikes
        </Button>
      </CardLayout>
    </Dialog>
  );
};

export default BarModal;

