import { useRef, useCallback, useEffect } from 'react';
import { Box, Typography, IconButton, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import {
  ComponentIcons,
  ComponentLabels,
  ComponentColors,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface MediaPlayerProps {
  title: string;
  isPlaying: boolean;
  currentTime: number;
  totalDuration: number;
  duration: string;
  isDragging: boolean;
  onPlayPause: () => void;
  onTimeChange: (newTime: number) => void;
  onDraggingChange: (dragging: boolean) => void;
}

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const useMediaPlayerStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    playerSection: {
      ...commonStyles.flexColumnGap(0),
      flexShrink: 0,
    },
    playerContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1.5),
    },
    topRow: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(2),
    },
    leftSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1.5),
      flexShrink: 0,
      alignItems: 'flex-start',
    },
    playButton: {
      width: '48px',
      height: '48px',
      borderRadius: '50%',
      backgroundColor: ComponentColors.ICON_PRIMARY,
      color: ComponentColors.TEXT_WHITE,
      padding: 0,
      flexShrink: 0,
      '&:hover': {
        backgroundColor: ComponentColors.ICON_PRIMARY,
        opacity: 0.9,
      },
      '& svg': {
        color: ComponentColors.TEXT_WHITE,
      },
    },
    playerTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '16px',
      fontWeight: 500,
      lineHeight: 1.5,
      textAlign: 'left',
      whiteSpace: 'nowrap',
    },
    playerContent: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
      flex: 1,
      minWidth: 0,
    },
    progressBarWrapper: {
      flex: 1,
      minWidth: 0,
      position: 'relative',
    },
    progressBar: {
      width: '100%',
      height: '4px',
      backgroundColor: ComponentColors.BG_GREY2,
      borderRadius: theme.spacing(0.5),
      cursor: 'pointer',
      position: 'relative',
      transition: 'background-color 0.2s ease, height 0.2s ease',
      '&:hover': {
        height: '6px',
        backgroundColor: ComponentColors.ICON_PRIMARY,
      },
    },
    progressFill: (percentage: number) => ({
      width: `${percentage}%`,
      height: '100%',
      backgroundColor: ComponentColors.ICON_PRIMARY,
      borderRadius: theme.spacing(0.5),
      position: 'absolute',
      left: 0,
      top: 0,
      transition: 'width 0.1s ease',
    }),
    progressHandle: (percentage: number) => ({
      position: 'absolute',
      left: `calc(${percentage}% - 6px)`,
      top: '50%',
      transform: 'translateY(-50%)',
      width: '12px',
      height: '12px',
      borderRadius: '50%',
      backgroundColor: ComponentColors.ICON_PRIMARY,
      cursor: 'grab',
      border: `2px solid ${ComponentColors.TEXT_WHITE}`,
      zIndex: 1,
      '&:active': {
        cursor: 'grabbing',
      },
    }),
    timeIndicator: {
      display: 'flex',
      alignItems: 'center',
      flexShrink: 0,
      marginLeft: theme.spacing(1),
    },
    timeText: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '12px',
      fontWeight: 400,
      whiteSpace: 'nowrap',
    },
  };
};

const MediaPlayer = ({
  title,
  isPlaying,
  currentTime,
  totalDuration,
  duration,
  isDragging,
  onPlayPause,
  onTimeChange,
  onDraggingChange,
}: MediaPlayerProps) => {
  const styles = useMediaPlayerStyles();
  const progressBarRef = useRef<HTMLDivElement>(null);

  const progressPercentage =
    totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Don't seek if clicking on the handle
    if ((e.target as HTMLElement).closest('[data-progress-handle]')) {
      return;
    }
    if (!progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (clickX / rect.width) * 100));
    const newTime = (percentage / 100) * totalDuration;
    onTimeChange(newTime);
  };

  const handleProgressBarMouseDown = () => {
    onDraggingChange(true);
  };

  const handleHandleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    onDraggingChange(true);
  };

  const handleProgressBarMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging || !progressBarRef.current) return;
      const rect = progressBarRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const percentage = Math.max(
        0,
        Math.min(100, (mouseX / rect.width) * 100)
      );
      const newTime = (percentage / 100) * totalDuration;
      onTimeChange(newTime);
    },
    [isDragging, totalDuration, onTimeChange]
  );

  const handleProgressBarMouseUp = useCallback(() => {
    if (isDragging) {
      onDraggingChange(false);
    }
  }, [isDragging, onDraggingChange]);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleProgressBarMouseMove);
      document.addEventListener('mouseup', handleProgressBarMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleProgressBarMouseMove);
        document.removeEventListener('mouseup', handleProgressBarMouseUp);
      };
    }
    return undefined;
  }, [isDragging, handleProgressBarMouseMove, handleProgressBarMouseUp]);

  return (
    <Box sx={styles.playerSection}>
      <Box sx={styles.playerContainer}>
        <Box sx={styles.topRow}>
          <IconButton sx={styles.playButton} onClick={onPlayPause}>
            <Icon
              path={isPlaying ? ComponentIcons.PAUSE : ComponentIcons.PLAY}
              size={1.5}
            />
          </IconButton>
          <Box sx={styles.playerContent}>
            <Box sx={styles.progressBarWrapper}>
              <Box
                ref={progressBarRef}
                sx={styles.progressBar}
                onClick={handleProgressBarClick}
                onMouseDown={handleProgressBarMouseDown}
              >
                <Box sx={styles.progressFill(progressPercentage)} />
                <Box
                  data-progress-handle
                  sx={styles.progressHandle(progressPercentage)}
                  onMouseDown={handleHandleMouseDown}
                />
              </Box>
            </Box>
            <Box sx={styles.timeIndicator}>
              <Typography sx={styles.timeText}>
                {formatTime(currentTime)} / {duration || '0:00'}
              </Typography>
            </Box>
          </Box>
        </Box>
        <Box sx={styles.leftSection}>
          <Typography sx={styles.playerTitle}>
            {title} {ComponentLabels.EARNINGS_CALL}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default MediaPlayer;
