import { useState } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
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
      ...commonStyles.backgroundColor(ComponentColors.BG_GREY1),
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      ...commonStyles.padding(3),
      overflow: 'hidden',
    },
    emptyState: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '400px',
    },
    emptyText: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '14px',
      fontWeight: 400,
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
