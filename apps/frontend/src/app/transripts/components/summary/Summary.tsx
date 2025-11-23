import { useState } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { QuarterlyReport, TabType } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import MediaPlayer from './MediaPlayer';
import Tabs from './Tabs';
import SummaryContent from './SummaryContent';

interface SummaryProps {
  selectedReport: QuarterlyReport | null;
}

const useSummaryStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
      minWidth: 0,
      height: '100%',
      minHeight: 0,
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BG_GREY1),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.padding(3),
      overflow: 'hidden',
    },
    emptyState: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      minHeight: '400px',
    },
    emptyText: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
  };
};

const parseDuration = (duration: string): number => {
  const [mins, secs] = duration.split(':').map(Number);
  return mins * 60 + secs;
};

const Summary = ({ selectedReport }: SummaryProps) => {
  const styles = useSummaryStyles();
  const [activeTab, setActiveTab] = useState<TabType>('summary');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); // in seconds
  const [isDragging, setIsDragging] = useState(false);

  const totalDuration = selectedReport?.duration
    ? parseDuration(selectedReport.duration)
    : 0;

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    // Audio playback logic would go here
  };

  const handleTimeChange = (newTime: number) => {
    setCurrentTime(newTime);
    // Seek audio logic would go here
  };

  const handleTabClick = (tab: TabType) => {
    setActiveTab(tab);
  };

  if (!selectedReport) {
    return (
      <Box sx={styles.container}>
        <Box sx={styles.emptyState}>
          <Typography sx={styles.emptyText}>
            Select a quarterly report to view summary
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={styles.container}>
      <Tabs activeTab={activeTab} onTabClick={handleTabClick} />

      <MediaPlayer
        title={selectedReport.title}
        isPlaying={isPlaying}
        currentTime={currentTime}
        totalDuration={totalDuration}
        duration={selectedReport.duration || '0:00'}
        isDragging={isDragging}
        onPlayPause={handlePlayPause}
        onTimeChange={handleTimeChange}
        onDraggingChange={setIsDragging}
      />

      <SummaryContent
        summary={selectedReport.summary || []}
        activeTab={activeTab}
      />
    </Box>
  );
};

export default Summary;
