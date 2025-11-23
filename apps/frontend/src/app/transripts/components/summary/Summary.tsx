import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { QuarterlyReport, TabType } from '../../utils/types';
import MediaPlayer from './MediaPlayer';
import Tabs from './Tabs';
import SummaryContent from './SummaryContent';
import { useSummaryStyles } from './Summary.styles';

interface SummaryProps {
  selectedReport: QuarterlyReport | null;
}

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
