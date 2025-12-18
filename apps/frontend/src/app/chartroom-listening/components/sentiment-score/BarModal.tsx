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
      >
        <Box sx={styles.barModalContent}>
          <Button
            onClick={handleLike}
            sx={styles.barModalButton}
            variant="text"
          >
            Likes
          </Button>
          <Button
            onClick={handleDislike}
            sx={styles.barModalButton}
            variant="text"
          >
            Dislikes
          </Button>
        </Box>
      </CardLayout>
    </Dialog>
  );
};

export default BarModal;

