import { useState, useRef, useEffect, useMemo } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useSearchParams } from 'react-router';
import { CompanyTranscriptSection } from '@ef-workspace/shared-utility';
import {
  QuarterlyReport,
  SummarySection as SummarySectionType,
  QuarterlyReportGroup,
  TabItem,
} from '../../utils/types';
import { COMPONENT_LABELS } from '../../utils/constants';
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
  selectedGroup: QuarterlyReportGroup | null;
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

      const currentHeader = section.section_title || defaultTitle;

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

const Summary = ({ selectedGroup }: SummaryProps) => {
  const styles = useSummaryStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';

  // Calculate tabs and selected report
  const [activeTabId, setActiveTabId] = useState<string>('');

  const tabs: TabItem[] = useMemo(() => {
    if (!selectedGroup || !selectedGroup.reports) return [];

    // Sort reports if needed (e.g. Summary first)
    const sortedReports = [...selectedGroup.reports].sort((a, b) => {
      const getPriority = (r: QuarterlyReport) => {
        const type = r.transcript_type?.toUpperCase() || '';
        const title = r.title.toUpperCase();
        if (type === 'PRESENTATION' || title.includes('PRESENTATION')) return 1;
        if (type === 'QNA' || title.includes('Q&A')) return 2;
        if (type === 'FULL' || title.includes('FULL TRANSCRIPT')) return 3;

        return 4;
      };
      return getPriority(a) - getPriority(b);
    });

    return sortedReports.map((report) => {
      let label = report.title || 'Transcript';
      const type = report.transcript_type?.toUpperCase() || '';
      const title = report.title.toUpperCase();

      if (type === 'SUMMARY' || title.includes('SUMMARY')) {
        label = COMPONENT_LABELS.PRESENTATION || 'Presentation';
      } else if (type === 'FULL' || title.includes('FULL TRANSCRIPT')) {
        label = 'Full Transcript';
        // Ensure it's not duplicating presentation
        if (label === 'Presentation') label = 'Full Transcript';
      } else if (type === 'QNA' || title.includes('Q&A')) {
        label = COMPONENT_LABELS.QA || 'Q&A';
      }

      return {
        id: report.id,
        label: label,
        isAiGenerated:
          label === (COMPONENT_LABELS.PRESENTATION || 'Presentation'),
      };
    });
  }, [selectedGroup]);

  // Set default active tab when tabs change
  useEffect(() => {
    if (tabs.length > 0) {
      // If current activeTabId is not in new tabs, reset to first
      if (!tabs.find((t) => t.id === activeTabId)) {
        setActiveTabId(tabs[0].id);
      }
    } else {
      setActiveTabId('');
    }
  }, [tabs, activeTabId]);

  const selectedReport = useMemo(() => {
    if (!selectedGroup) return null;
    return selectedGroup.reports.find((r) => r.id === activeTabId) || null;
  }, [selectedGroup, activeTabId]);

  // Audio State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); // in seconds
  const [audioDuration, setAudioDuration] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const printRef = useRef<HTMLDivElement>(null);

  // Get audio path from selected report or fallback to any report in the group
  const audioPath = useMemo(() => {
    // Check if the current report has audio
    if (selectedReport?.audio_url) return selectedReport.audio_url;

    // If not, try to find another report in the same group that has audio
    if (selectedGroup?.reports) {
      // Try to find one explicitly marked as FULL or QNA first as they likely have audio
      const full = selectedGroup.reports.find(
        (r) =>
          (r.transcript_type?.toUpperCase() === 'FULL' ||
            r.title.toUpperCase().includes('FULL') ||
            r.transcript_type?.toUpperCase() === 'QNA') &&
          r.audio_url // Ensure it actually has a URL
      );
      if (full?.audio_url) return full.audio_url;

      // Fallback to any report that has audio
      const any = selectedGroup.reports.find((r) => r.audio_url);
      return any?.audio_url || '';
    }
    return '';
  }, [selectedReport, selectedGroup]);

  const { data: audioData, isLoading: isAudioLoading } = useTranscriptAudio(
    audioPath,
    !!audioPath
  );

  const [playbackRate, setPlaybackRate] = useState(1);
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Fetch content for all reports in the group at once by omitting transcriptId
  // This assumes the backend endpoint supports fetching by quarter/year/stockId without transcriptId
  // and returns combined or relevant content.
  const { data: transcriptContentData } = useTranscriptContent(
    ticker,
    selectedReport?.quarter || '',
    selectedReport?.year || 0,
    !!selectedGroup, // Enable if group is selected
    undefined, // Do NOT filter by specific transcript ID to avoid refetching on tab change
    selectedReport?.stock_id || undefined
  );

  const summaryContent = useMemo(() => {
    if (transcriptContentData && transcriptContentData.length > 0) {
      // If we fetched all content, we might need to filter it based on the active tab/report type if the backend returns everything mixed.
      // However, processTranscriptData seems to handle sections.

      // If the backend returns sections with 'transcript_id', we could filter here.
      // Assuming processTranscriptData just formats what's given.

      // Filter data relevant to the current active tab (transcript ID)
      // This requires the CompanyTranscriptSection to have transcript_id or similar field if we fetched mixed data.
      // If the backend filters by transcriptId when provided, but returns all when not provided:

      let relevantData = transcriptContentData;

      // Check if sections have transcript_id and filter if they do
      if (relevantData.some((d) => (d as any).transcript_id)) {
        if (selectedReport?.id) {
          relevantData = relevantData.filter(
            (d) =>
              String((d as any).transcript_id) === String(selectedReport.id)
          );
        }
      }

      return processTranscriptData(
        relevantData,
        selectedReport?.title || 'Summary'
      );
    }
    return selectedReport?.summary || [];
  }, [transcriptContentData, selectedReport]);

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
      audioRef.current.play().catch(() => {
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
        audioRef.current.play().catch(() => {
          // Auto-play failed, possibly due to browser policy or user interaction requirements
        });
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
        const hiddenElements = clone.querySelectorAll(
          '[data-print-hidden="true"]'
        );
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
      } catch {
        // Silently fail or handle UI-wise if needed, but remove console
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

  const handleTabClick = (tabId: string) => {
    setActiveTabId(tabId);
  };

  if (!selectedGroup) {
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

  // Determine view mode based on selected report
  // If Q&A, show TranscriptQA. Otherwise show SummaryContent.
  const isQnA =
    selectedReport?.transcript_type === 'QNA' ||
    selectedReport?.title?.toUpperCase().includes('Q&A');
  const isPresentation =
    selectedReport?.transcript_type === 'PRESENTATION' ||
    selectedReport?.title?.toUpperCase().includes('PRESENTATION');
  const showSummaryView = !isQnA;

  return (
    <Box sx={styles.container}>
      <Tabs
        activeTab={activeTabId}
        onTabClick={handleTabClick}
        tabs={tabs}
        rightContent={downloadButton}
      />

      {isPresentation && (
        <>
          {/* Only show media player if audio path is present */}
          {audioPath && (
            <MediaPlayer
              title={selectedReport?.title || ''}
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

      {showSummaryView ? (
        <div
          ref={printRef}
          style={{
            flex: 1,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          <SummaryContent summary={summaryContent} />
        </div>
      ) : (
        <div
          ref={printRef}
          style={{
            flex: 1,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          <TranscriptQA sections={transcriptContentData || []} />
        </div>
      )}
    </Box>
  );
};

export default Summary;
