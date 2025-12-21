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
  onAll: () => void;
  timestamp?: string;
}

const BarModal = ({ open, onClose, onLike, onDislike, onAll, timestamp }: BarModalProps) => {
  const styles = useSentimentChartStyles();
  const theme = useTheme();

  // Simple wrappers to close on click
  const handleLike = () => { onLike(); onClose(); };
  const handleDislike = () => { onDislike(); onClose(); };
  const handleAll = () => { onAll(); onClose(); };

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
          <Button
            onClick={handleAll}
            sx={styles.barModalButton}
            variant="text"
          >
            All
          </Button>
        </Box>
      </CardLayout>
    </Dialog>
  );
};

export default BarModal;

