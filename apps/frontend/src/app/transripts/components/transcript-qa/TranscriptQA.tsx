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
                audioRef.current.play().catch(console.error);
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

    // Parsing duration from string "MM:SS" to seconds for the player? 
    // The player calculates progress based on totalDuration.
    // If the section doesn't have duration, we might default to 0. 
    // Ideally we parse qaSection.duration
    const parseDuration = (d?: string) => {
        if (!d) return 0;
        const [m, s] = d.split(':').map(Number);
        return (m * 60) + s;
    };

    const totalDuration = parseDuration(qaSection.duration);

    return (
        <Box sx={styles.container}>
            {/* Audio Player at Top */}
            <MediaPlayer
                title={qaSection.section_title || 'Q&A Session'}
                isPlaying={isPlaying}
                currentTime={currentTime}
                totalDuration={totalDuration}
                duration={qaSection.duration || '0:00'}
                isDragging={isDragging}
                onPlayPause={handlePlayPause}
                onTimeChange={handleTimeChange}
                onDraggingChange={setIsDragging}
                disabled={isAudioLoading && shouldFetchAudio && !audioData}
            />

            {/* Audio Element */}
            {audioData?.audio_url && (
                <audio
                    ref={audioRef}
                    src={audioData.audio_url}
                    onTimeUpdate={handleAudioTimeUpdate}
                    onEnded={handleAudioEnded}
                    preload="none"
                    style={{ display: 'none' }}
                />
            )}

            {/* Q&A Content */}
            <Box sx={{ mt: 3, px: 2 }}>
                <Typography variant="body1" sx={{ color: COMPONENT_COLORS.TEXT_WHITE, whiteSpace: 'pre-wrap' }}>
                    {qaSection.content}
                </Typography>
            </Box>
        </Box>
    );
};

export default TranscriptQA;
