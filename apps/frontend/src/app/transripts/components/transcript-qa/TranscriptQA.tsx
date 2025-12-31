import { useState, useRef, useEffect, useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { CompanyTranscriptSection } from '@ef-workspace/shared-utility';
import { useTranscriptQAStyles } from './TranscriptQA.styles';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useTranscriptAudio } from '../../../../api-hooks/transcripts/useTranscripts';
import MediaPlayer from '../summary/MediaPlayer';

interface TranscriptQAProps {
    sections: CompanyTranscriptSection[];
}

const TranscriptQA = ({ sections }: TranscriptQAProps) => {
    const styles = useTranscriptQAStyles();

    // Find the Q&A section
    const qaSection = useMemo(() => {
        return sections.find(s =>
            s.section_title?.toLowerCase().includes('q&a') ||
            s.audio_url?.toLowerCase().includes('qna')
        );
    }, [sections]);

    // Audio State
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [shouldFetchAudio, setShouldFetchAudio] = useState(false);

    const audioRef = useRef<HTMLAudioElement>(null);
    const audioPath = qaSection?.audio_url || '';

    const { data: audioData, isLoading: isAudioLoading } = useTranscriptAudio(
        audioPath,
        shouldFetchAudio
    );

    const [playbackRate, setPlaybackRate] = useState(1);
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.playbackRate = playbackRate;
        }
    }, [playbackRate]);

    // State for duration from metadata
    const [audioDuration, setAudioDuration] = useState(0);

    const handleLoadedMetadata = () => {
        if (audioRef.current) {
            const d = audioRef.current.duration;
            if (!isNaN(d) && d !== Infinity) {
                setAudioDuration(d);
            }
        }
    };

    const parseDuration = (d?: string) => {
        if (!d) return 0;
        const [m, s] = d.split(':').map(Number);
        return (m * 60) + s;
    };

    // Audio effects
    useEffect(() => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.play().catch(() => setIsPlaying(false));
        } else {
            audioRef.current.pause();
        }
    }, [isPlaying]);

    useEffect(() => {
        if (audioData?.audio_url && audioRef.current && shouldFetchAudio) {
            if (isPlaying) {
                audioRef.current.play().catch(() => { });
            }
        }
    }, [audioData, shouldFetchAudio, isPlaying]);

    const handlePlayPause = () => {
        if (!shouldFetchAudio) setShouldFetchAudio(true);
        setIsPlaying(!isPlaying);
    };

    const handleTimeChange = (newTime: number) => {
        setCurrentTime(newTime);
        if (audioRef.current) audioRef.current.currentTime = newTime;
    };

    const handleAudioTimeUpdate = () => {
        if (audioRef.current && !isDragging) {
            setCurrentTime(audioRef.current.currentTime);
        }
    };

    const handleAudioEnded = () => {
        setIsPlaying(false);
        setCurrentTime(0);
        if (audioRef.current) audioRef.current.currentTime = 0;
    };

    if (!qaSection) {
        return (
            <Box sx={styles.container}>
                <Typography sx={{ color: COMPONENT_COLORS.TEXT_WHITE }}>
                    No Q&A section found for this transcript.
                </Typography>
            </Box>
        );
    }

    const finalDuration = audioDuration || parseDuration(qaSection.duration);
    const displayDuration = audioDuration
        ? `${Math.floor(audioDuration / 60)}:${Math.floor(audioDuration % 60).toString().padStart(2, '0')}`
        : qaSection.duration || '0:00';

    return (
        <Box sx={styles.container}>
            {/* Audio Player at Top - Fixed */}
            <Box sx={{ flexShrink: 0 }} data-print-hidden="true">
                <MediaPlayer
                    title={qaSection.section_title || 'Q&A Session'}
                    isPlaying={isPlaying}
                    currentTime={currentTime}
                    totalDuration={finalDuration}
                    duration={displayDuration}
                    isDragging={isDragging}
                    onPlayPause={handlePlayPause}
                    onTimeChange={handleTimeChange}
                    onDraggingChange={setIsDragging}
                    disabled={isAudioLoading && shouldFetchAudio && !audioData}
                    playbackRate={playbackRate}
                    onPlaybackRateChange={setPlaybackRate}
                />
            </Box>

            {/* Audio Element */}
            {audioData?.audio_url && (
                <audio
                    ref={audioRef}
                    src={audioData.audio_url}
                    onTimeUpdate={handleAudioTimeUpdate}
                    onEnded={handleAudioEnded}
                    onLoadedMetadata={handleLoadedMetadata}
                    preload="metadata"
                    style={{ display: 'none' }}
                />
            )}

            {/* Scrollable Q&A Content */}
            <Box sx={styles.contentSection}>
                <Box sx={{ px: 2, pb: 2 }}>
                    <Typography variant="body1" sx={{ color: COMPONENT_COLORS.TEXT_WHITE, whiteSpace: 'pre-wrap' }}>
                        {qaSection.content?.replace(/={2,}/g, '').trim()}
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
};

export default TranscriptQA;
