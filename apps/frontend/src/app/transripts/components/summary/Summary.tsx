import { useState, useRef, useEffect, useMemo } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useSearchParams } from 'react-router';
import { CompanyTranscriptSection } from '@ef-workspace/shared-utility';
import {
  QuarterlyReport,
  TabType,
  SummarySection as SummarySectionType,
} from '../../utils/types';
import { MediaPlayer, Tabs, SummaryContent } from './';
import TranscriptQA from '../transcript-qa/TranscriptQA';
import { useSummaryStyles } from './Summary.styles';
import { formatTime } from '../../../../utils';
import { generatePdfBlob } from '../../../../utils/pdf-generator';
import { saveAs } from 'file-saver';
import {
  useTranscriptAudio,
  useTranscriptContent,
} from '../../../../api-hooks/transcripts/useTranscripts';

interface SummaryProps {
  selectedReport: QuarterlyReport | null;
}

const parseDuration = (duration: string): number => {
  const [mins, secs] = duration.split(':').map(Number);
  return mins * 60 + secs;
};

const cleanText = (text: string): string => {
  return text.replace(/={2,}/g, '').trim();
};

const splitPoints = (text: string): string[] => {
  // Handle various bullet point styles
  if (!text) return [];

  // Clean up starting/ending whitespace
  text = cleanText(text);

  // If text starts with a dash/bullet, we want to treat it as a list
  // Split by newlines that start with a bullet/dash
  const points = text.split(/(?:\r\n|\r|\n)(?:\s*[-•*]\s*)/);

  // Also handle the very first item if it starts with a bullet
  if (points[0].match(/^\s*[-•*]\s*/)) {
    points[0] = points[0].replace(/^\s*[-•*]\s*/, '');
  }

  return points.map((p) => cleanText(p)).filter((p) => p.length > 0);
};

const processTranscriptData = (
  data: CompanyTranscriptSection[],
  defaultTitle: string
): SummarySectionType[] => {
  if (!data || data.length === 0) return [];

  return data.flatMap((section) => {
    const content = section.content || '';

    // Check if content uses ====== separators (or ==)
    const separatorRegex = /={2,}/;
    if (separatorRegex.test(content)) {
      // Split and remove empty entries
      const parts = content
        .split(separatorRegex)
        .map((p) => p.trim())
        .filter(Boolean);
      const processedSections: SummarySectionType[] = [];

      let currentHeader = section.section_title || defaultTitle;

      // Heuristic parsing: Assume [Header, Body, Header, Body...] pattern
      // Because splitting "=== HEAD === BODY" gives ["HEAD", "BODY"]

      for (let i = 0; i < parts.length; i++) {
        const rawPart = parts[i];
        const part = cleanText(rawPart);

        if (!part) continue;

        // SKIP if it looks like the main title (redundant)
        if (
          part.toUpperCase().includes('EARNINGS CALL') &&
          part.toUpperCase().includes('SUMMARY')
        ) {
          continue;
        }

        // If it's a short text, assume it's a header
        if (part.length < 100 && !part.includes('\n')) {
          // It is a header
          // Try to look ahead for the body
          if (i + 1 < parts.length) {
            const body = parts[i + 1];
            processedSections.push({
              heading: part,
              points: splitPoints(body),
            });
            i++; // Consumed body
          } else {
            // Header at the end? Treat as body or header with no content
            processedSections.push({ heading: part, points: [] });
          }
        } else {
          // It's a body without a preceding header (or strict alteration failed)
          // Just add it under the current/default section title
          processedSections.push({
            heading: currentHeader,
            points: splitPoints(part),
          });
        }
      }
      return processedSections;
    }

    // Default cleanup if no separators
    return [
      {
        heading: section.section_title || defaultTitle,
        points: splitPoints(content),
      },
    ];
  });
};

const Summary = ({ selectedReport }: SummaryProps) => {
  const styles = useSummaryStyles();
  const [activeTab, setActiveTab] = useState<TabType>('summary');
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';

  // Audio State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); // in seconds
  const [audioDuration, setAudioDuration] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const printRef = useRef<HTMLDivElement>(null);

  // Disable audio for "Full Transcript" reports
  const isFullTranscript = selectedReport?.title?.toLowerCase().includes('full transcript');
  const audioPath = (!isFullTranscript && selectedReport?.audio_url) ? selectedReport.audio_url : '';

  const { data: audioData, isLoading: isAudioLoading } = useTranscriptAudio(
    audioPath,
    true
  );

  const [playbackRate, setPlaybackRate] = useState(1);
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const { data: transcriptContentData } = useTranscriptContent(
    ticker,
    selectedReport?.quarter || '',
    selectedReport?.year || 0,
    !!selectedReport,
    selectedReport?.id ? Number(selectedReport.id) : undefined,
    selectedReport?.stock_id || undefined
  );

  const summaryContent = useMemo(() => {
    if (transcriptContentData && transcriptContentData.length > 0) {
      return processTranscriptData(
        transcriptContentData,
        selectedReport?.title || 'Summary'
      );
    }
    return selectedReport?.summary || [];
  }, [transcriptContentData, selectedReport]);

  // Auto-switch tab based on report type
  useEffect(() => {
    const type = selectedReport?.transcript_type?.toUpperCase();
    if (type === 'QNA' || selectedReport?.title?.toUpperCase().includes('Q&A')) {
      setActiveTab('full-transcript');
    } else if (type === 'FULL' || selectedReport?.title?.toUpperCase().includes('FULL TRANSCRIPT')) {
      // For full transcripts, default to summary tab but allow toggle
      setActiveTab('summary');
    } else {
      setActiveTab('summary');
    }
  }, [selectedReport]);

  const finalDuration =
    audioDuration ||
    (selectedReport?.duration ? parseDuration(selectedReport.duration) : 0);

  const displayDuration = audioDuration
    ? formatTime(audioDuration)
    : selectedReport?.duration || '0:00';

  // Sync audio play/pause with state
  useEffect(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.play().catch((e) => {
        console.error('Playback failed:', e);
        setIsPlaying(false);
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  // Auto-play when audio source is loaded and user intended to play
  useEffect(() => {
    if (audioData?.audio_url && audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(console.error);
      }
    }
  }, [audioData, isPlaying]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleTimeChange = (newTime: number) => {
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const handleAudioTimeUpdate = () => {
    if (audioRef.current && !isDragging) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      const d = audioRef.current.duration;
      if (!isNaN(d) && d !== Infinity) {
        setAudioDuration(d);
      }
    }
  };

  const handleDownloadReport = async () => {
    if (printRef.current) {
      try {
        // Clone the element to manipulate styles for PDF generation
        const clone = printRef.current.cloneNode(true) as HTMLElement;

        // Apply print-friendly styles to the clone
        clone.style.height = 'auto';
        clone.style.overflow = 'visible';
        clone.style.position = 'absolute';
        clone.style.top = '-9999px';
        clone.style.left = '0';
        clone.style.width = '210mm'; // A4 width
        clone.style.padding = '20px'; // Small internal padding
        clone.style.boxSizing = 'border-box';
        clone.style.backgroundColor = '#ffffff';
        clone.style.color = '#000000';

        // Recursively enforce black text on all children
        const elements = clone.querySelectorAll('*');
        elements.forEach((el) => {
          if (el instanceof HTMLElement) {
            el.style.color = '#000000';
          }
        });

        // Ensure bullets are visible (set bg to black)
        const bullets = clone.querySelectorAll('[data-print-bullet="true"]');
        bullets.forEach((el) => {
          if (el instanceof HTMLElement) {
            el.style.backgroundColor = '#000000';
          }
        });

        // Hide elements marked for print-hidden (e.g. Media Player in Q&A)
        const hiddenElements = clone.querySelectorAll('[data-print-hidden="true"]');
        hiddenElements.forEach((el) => {
          if (el instanceof HTMLElement) {
            el.style.display = 'none';
          }
        });

        document.body.appendChild(clone);

        const blob = await generatePdfBlob(clone);
        saveAs(blob, `${selectedReport?.title || 'Transcript'}.pdf`);

        // Cleanup
        document.body.removeChild(clone);
      } catch (error) {
        console.error('Error downloading report:', error);
      }
    }
  };

  const downloadButton = (
    <Button
      variant="outlined"
      size="small"
      onClick={handleDownloadReport}
      sx={{
        color: '#fff',
        borderColor: 'rgba(255, 255, 255, 0.5)',
        '&:hover': {
          borderColor: '#fff',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
        },
      }}
    >
      Download Transcript
    </Button>
  );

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
      <Tabs
        activeTab={activeTab}
        onTabClick={handleTabClick}
        rightContent={downloadButton}
      />

      {activeTab === 'summary' && (
        <>
          {/* Only show media player if audio path is present */}
          {audioPath && (
            <MediaPlayer
              title={selectedReport.title}
              isPlaying={isPlaying}
              currentTime={currentTime}
              totalDuration={finalDuration}
              duration={displayDuration}
              isDragging={isDragging}
              onPlayPause={handlePlayPause}
              onTimeChange={handleTimeChange}
              onDraggingChange={setIsDragging}
              disabled={isAudioLoading && !audioData} // Disable while first loading
              playbackRate={playbackRate}
              onPlaybackRateChange={setPlaybackRate}
            />
          )}
          <Box sx={{ pb: 0, pt: 2 }}>
            <Typography
              variant="h6"
              sx={{
                color: '#fff',
                fontWeight: 600,
                textTransform: 'uppercase',
                fontSize: '1rem',
              }}
            >
              AI Summary
            </Typography>
          </Box>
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
        </>
      )}

      {activeTab === 'summary' ? (
        <div ref={printRef} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <SummaryContent summary={summaryContent} activeTab={activeTab} />
        </div>
      ) : (
        <div ref={printRef} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <TranscriptQA sections={transcriptContentData || []} />
        </div>
      )}
    </Box>
  );
};

export default Summary;
