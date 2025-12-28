import { useRef, useCallback, useEffect, useState } from 'react';
import { Box, Typography, IconButton, Menu, MenuItem, Button } from '@mui/material';
import Icon from '@mdi/react';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
} from '../../utils/constants';
import { formatTime } from '../../../../utils';
import { useMediaPlayerStyles } from './Summary.styles';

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
  disabled?: boolean;
  playbackRate?: number;
  onPlaybackRateChange?: (rate: number) => void;
}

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
  disabled = false,
  playbackRate = 1,
  onPlaybackRateChange,
}: MediaPlayerProps) => {
  const styles = useMediaPlayerStyles();
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleSpeedChange = (rate: number) => {
    if (onPlaybackRateChange) {
      onPlaybackRateChange(rate);
    }
    setAnchorEl(null);
  };

  const progressPercentage =
    totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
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
    if (disabled) return;
    onDraggingChange(true);
  };

  const handleHandleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.stopPropagation();
    onDraggingChange(true);
  };

  const handleProgressBarMouseMove = useCallback(
    (e: MouseEvent) => {
      if (disabled || !isDragging || !progressBarRef.current) return;
      const rect = progressBarRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const percentage = Math.max(
        0,
        Math.min(100, (mouseX / rect.width) * 100)
      );
      const newTime = (percentage / 100) * totalDuration;
      onTimeChange(newTime);
    },
    [isDragging, totalDuration, onTimeChange, disabled]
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
    <Box
      sx={{
        ...styles.playerSection,
        opacity: disabled ? 0.5 : 1,
        pointerEvents: disabled ? 'none' : 'auto',
      }}
    >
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
                <Box sx={styles.getProgressFill(progressPercentage)} />
                <Box
                  data-progress-handle
                  sx={styles.getProgressHandle(progressPercentage)}
                  onMouseDown={handleHandleMouseDown}
                />
              </Box>
            </Box>
            <Box sx={styles.timeIndicator}>
              <Typography sx={styles.timeText}>
                {formatTime(currentTime)} / {duration || '0:00'}
              </Typography>
            </Box>
            {/* Speed Control */}
            <Box sx={{ ml: 1 }}>
              <Button
                size="small"
                onClick={(e) => setAnchorEl(e.currentTarget)}
                sx={{
                  ...styles.timeText,
                  minWidth: 'auto',
                  p: 0.5,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)'
                  }
                }}
              >
                {playbackRate}x
              </Button>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                anchorOrigin={{
                  vertical: 'top',
                  horizontal: 'left',
                }}
                transformOrigin={{
                  vertical: 'bottom',
                  horizontal: 'left',
                }}
              >
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                  <MenuItem
                    key={rate}
                    onClick={() => handleSpeedChange(rate)}
                    selected={rate === playbackRate}
                    dense
                  >
                    {rate}x
                  </MenuItem>
                ))}
              </Menu>
            </Box>
          </Box>
        </Box>
        <Box sx={styles.leftSection}>
          {!disabled && (
            <Typography sx={styles.playerTitle}>
              {title} {COMPONENT_LABELS.EARNINGS_CALL}
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default MediaPlayer;
