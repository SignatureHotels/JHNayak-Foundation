import { useRef, useCallback, useEffect } from 'react';
import { Box, Typography, IconButton, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
  COMPONENT_COLORS,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { formatTime } from '../../../../utils';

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

const useMediaPlayerStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    playerSection: {
      ...commonStyles.flexColumnGap(0),
      flexShrink: 0,
    },
    playerContainer: {
      ...commonStyles.flexColumnGap(1.5),
    },
    topRow: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    leftSection: {
      ...commonStyles.flexColumnGap(1.5),
      flexShrink: 0,
      ...commonStyles.flexAlignStart,
    },
    playButton: {
      width: theme.spacing(6),
      height: theme.spacing(6),
      borderRadius: '50%',
      backgroundColor: COMPONENT_COLORS.ICON_PRIMARY,
      color: COMPONENT_COLORS.TEXT_WHITE,
      padding: 0,
      flexShrink: 0,
      '&:hover': {
        backgroundColor: COMPONENT_COLORS.ICON_PRIMARY,
        opacity: 0.9,
      },
      '& svg': {
        color: COMPONENT_COLORS.TEXT_WHITE,
      },
    },
    playerTitle: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.h6.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight,
      lineHeight: 1.5,
      textAlign: 'left',
      whiteSpace: 'nowrap',
    },
    playerContent: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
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
      height: theme.spacing(0.5),
      backgroundColor: COMPONENT_COLORS.BG_GREY2,
      ...commonStyles.borderRadius(0.5),
      cursor: 'pointer',
      position: 'relative',
      transition: 'background-color 0.2s ease, height 0.2s ease',
      '&:hover': {
        height: theme.spacing(0.75),
        backgroundColor: COMPONENT_COLORS.ICON_PRIMARY,
      },
    },
    progressFill: (percentage: number) => ({
      width: `${percentage}%`,
      height: '100%',
      backgroundColor: COMPONENT_COLORS.ICON_PRIMARY,
      ...commonStyles.borderRadius(0.5),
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
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      borderRadius: '50%',
      backgroundColor: COMPONENT_COLORS.ICON_PRIMARY,
      cursor: 'grab',
      border: `2px solid ${COMPONENT_COLORS.TEXT_WHITE}`,
      zIndex: 1,
      '&:active': {
        cursor: 'grabbing',
      },
    }),
    timeIndicator: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
      ...commonStyles.ml(1),
    },
    timeText: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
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
              path={isPlaying ? COMPONENT_ICONS.PAUSE : COMPONENT_ICONS.PLAY}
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
            {title} {COMPONENT_LABELS.EARNINGS_CALL}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default MediaPlayer;
