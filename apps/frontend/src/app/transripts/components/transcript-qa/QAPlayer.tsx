import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiPlay, mdiPause } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { COMPONENT_COLORS } from '../../utils/constants';

interface QAPlayerProps {
    duration: string;
}

const parseDuration = (duration: string): number => {
    const [mins, secs] = duration.split(':').map(Number);
    return mins * 60 + secs;
};

const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const QAPlayer = ({ duration }: QAPlayerProps) => {
    const totalDuration = parseDuration(duration);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const progressBarRef = useRef<HTMLDivElement>(null);

    const togglePlay = () => setIsPlaying(!isPlaying);

    const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!progressBarRef.current) return;
        const rect = progressBarRef.current.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const percentage = Math.max(0, Math.min(100, (clickX / rect.width) * 100));
        const newTime = (percentage / 100) * totalDuration;
        setCurrentTime(newTime);
    };

    const handleProgressBarMouseDown = () => {
        setIsDragging(true);
    };

    const handleProgressBarMouseMove = useCallback(
        (e: MouseEvent) => {
            if (!isDragging || !progressBarRef.current) return;
            const rect = progressBarRef.current.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const percentage = Math.max(0, Math.min(100, (mouseX / rect.width) * 100));
            const newTime = (percentage / 100) * totalDuration;
            setCurrentTime(newTime);
        },
        [isDragging, totalDuration]
    );

    const handleProgressBarMouseUp = useCallback(() => {
        if (isDragging) {
            setIsDragging(false);
        }
    }, [isDragging]);

    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleProgressBarMouseMove);
            document.addEventListener('mouseup', handleProgressBarMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleProgressBarMouseMove);
                document.removeEventListener('mouseup', handleProgressBarMouseUp);
            };
        }
    }, [isDragging, handleProgressBarMouseMove, handleProgressBarMouseUp]);

    // Simulate playback
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isPlaying && !isDragging) {
            interval = setInterval(() => {
                setCurrentTime((prev) => {
                    if (prev >= totalDuration) {
                        setIsPlaying(false);
                        return 0;
                    }
                    return prev + 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isPlaying, isDragging, totalDuration]);

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
            {/* Play Button */}
            <Box
                onClick={togglePlay}
                sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    backgroundColor: themeColors.primaryButtonText,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                }}
            >
                <Icon path={isPlaying ? mdiPause : mdiPlay} size={1} color={themeColors.black} />
            </Box>

            {/* Progress Bar Container */}
            <Box
                sx={{
                    flex: 1,
                    height: 12, // Increased touch area height for better usability, visual line will be smaller
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                    position: 'relative'
                }}
                ref={progressBarRef}
                onClick={handleProgressBarClick}
                onMouseDown={handleProgressBarMouseDown}
            >
                {/* Visual Track */}
                <Box sx={{
                    position: 'absolute',
                    width: '100%',
                    height: 4,
                    backgroundColor: COMPONENT_COLORS.BG_GREY2,
                    borderRadius: 2,
                }} />

                {/* Active Fill */}
                <Box sx={{
                    position: 'absolute',
                    left: 0,
                    width: `${(currentTime / totalDuration) * 100}%`,
                    height: 4,
                    backgroundColor: themeColors.primaryButtonText,
                    borderRadius: 2,
                    pointerEvents: 'none' // Let clicks pass through to container
                }} />

                {/* Handle (optional but helps dragging visual) */}
                {isDragging && (
                    <Box sx={{
                        position: 'absolute',
                        left: `${(currentTime / totalDuration) * 100}%`,
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: themeColors.white,
                        transform: 'translateX(-50%)',
                        pointerEvents: 'none',
                        boxShadow: '0 0 4px rgba(0,0,0,0.5)'
                    }} />
                )}
            </Box>

            {/* Time */}
            <Typography sx={{ color: COMPONENT_COLORS.TEXT_WHITE_70, fontSize: '12px', fontFamily: 'Inter', minWidth: 60, textAlign: 'right' }}>
                {formatTime(currentTime)} / {duration}
            </Typography>
        </Box>
    );
};

export default QAPlayer;
