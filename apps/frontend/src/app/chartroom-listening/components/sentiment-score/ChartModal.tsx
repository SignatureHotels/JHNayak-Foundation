import { Dialog, DialogContent, Box, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { CardLayout } from '../../../../components/card-layout';
import FilterSection from '../filter-section/FilterSection';
import SentimentChart from './SentimentChart';
import { useChartModalStyles } from './SentimentScore.styles';

interface ChatRoomFilterState {
  countries: string[];
  platforms: string[];
  chatRooms: string[];
  influencers: string[];
}

interface ChartModalProps {
  open: boolean;
  onClose: () => void;
  stockId: number;
  ticker?: string;
  timeFilter: string;
  reactionFilter: string;
  onTimeChange: (timeFilter: string) => void;
  onReactionChange: (reactionFilter: string) => void;
  activeFilters?: ChatRoomFilterState;
  rsiValue?: number;
  customDateRange?: { start: Date | null; end: Date | null };
}

const ChartModal = ({
  open,
  onClose,
  stockId,
  ticker,
  timeFilter,
  reactionFilter,
  onTimeChange,
  onReactionChange,
  activeFilters,
  rsiValue,
  customDateRange,
}: ChartModalProps) => {
  const styles = useChartModalStyles();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      fullWidth
      sx={styles.dialog}
      slotProps={{
        paper: {
          sx: styles.dialogPaper,
        },
      }}
    >
      <DialogContent sx={styles.content}>
        <CardLayout variant="black" sx={styles.cardLayout}>
          <Box sx={styles.header}>
            <IconButton onClick={onClose} sx={styles.closeButton} size="small">
              <Icon
                path={COMPONENT_ICONS.CLOSE}
                size={1}
                color={themeColors.white}
              />
            </IconButton>
          </Box>
          <FilterSection
            onTimeChange={onTimeChange}
            onReactionChange={onReactionChange}
            hideFullscreen={true}
            showRSINextToTitle={true}
            initialTimeFilter={timeFilter}
            initialReactionFilter={reactionFilter}
            rsiValue={rsiValue}
            customDateRange={customDateRange}
          />
          <Box sx={styles.chartContainer}>
            <SentimentChart
              stockId={stockId}
              ticker={ticker}
              timeFilter={timeFilter}
              reactionFilter={reactionFilter}
              legendPosition="none"
              activeFilters={activeFilters}
              customDateRange={customDateRange}
            />
          </Box>
        </CardLayout>
      </DialogContent>
    </Dialog>
  );
};

export default ChartModal;
