import { useState, useRef, useEffect, useMemo } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useSearchParams } from 'react-router';
import { CompanyTranscriptSection } from '@ef-workspace/shared-utility';
import {
  QuarterlyReport,
  DocumentViewMode,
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
  useTranscriptDocument,
} from '../../../../api-hooks/transcripts/useTranscripts';

interface SummaryProps {
  selectedGroup: QuarterlyReportGroup | null;
  hasGroups: boolean;
  documentViewMode: DocumentViewMode;
  onDocumentSummaryFallbackToPdf?: () => void;
}

const parseDuration = (duration: string): number => {
  const [mins, secs] = duration.split(':').map(Number);
  return mins * 60 + secs;
};

const cleanText = (text: string): string => {
  const cleanedText = text.replace(/\u00b6/g, '\n').replace(/={2,}/g, '').trim();
  return cleanedText === 'No transcript available. Source document only.'
    ? 'Summary will upload soon'
    : cleanedText;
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

  // Pass 1: Flatten and clean all sections
  const allFlattened: SummarySectionType[] = data.flatMap((section) => {
    const content = section.content || '';
    const sectionTitle =
      section.section_title?.toLowerCase() === 'document'
        ? 'Summary Details'
        : section.section_title || defaultTitle;

    const separatorRegex = /={2,}/;
    if (separatorRegex.test(content)) {
      const parts = content
        .split(separatorRegex)
        .map((p) => p.trim())
        .filter(Boolean);

      const processed: SummarySectionType[] = [];
      for (let i = 0; i < parts.length; i++) {
        const part = cleanText(parts[i]);
        if (!part) continue;

        // If it looks like a header (short, no newlines)
        if (part.length < 100 && !part.includes('\n')) {
          if (i + 1 < parts.length) {
            processed.push({
              heading: part,
              points: splitPoints(parts[i + 1]),
            });
            i++; // Consumed body
          } else {
            processed.push({ heading: part, points: [] });
          }
        } else {
          processed.push({
            heading: sectionTitle,
            points: splitPoints(part),
          });
        }
      }
      return processed;
    }

    return [{
      heading: sectionTitle,
      points: splitPoints(content),
    }];
  });

  // Pass 2: Merge consecutive sections with same heading and skip duplicates
  const merged: SummarySectionType[] = [];
  const seenContent = new Set<string>();

  allFlattened.forEach((section) => {
    const heading = section.heading.trim();
    // Normalize content for comparison: combine points, lower case, strip extra whitespace
    const contentKey = section.points
      .join(' ')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();

    if (!contentKey) return;

    // Skip redundant headers that match the default title or common terms
    const isRedundantHeader =
      heading.toUpperCase() === defaultTitle.toUpperCase() ||
      heading.toUpperCase() === 'FULL TRANSCRIPT' ||
      heading.toUpperCase() === 'TRANSCRIPT';

    // Avoid exact duplicate content segments
    if (seenContent.has(contentKey)) return;
    seenContent.add(contentKey);

    const last = merged[merged.length - 1];
    if (last && last.heading === heading) {
      last.points.push(...section.points);
    } else {
      merged.push({ ...section, heading: isRedundantHeader ? defaultTitle : heading });
    }
  });

  return merged;
};

const Summary = ({
  selectedGroup,
  hasGroups,
  documentViewMode,
  onDocumentSummaryFallbackToPdf,
}: SummaryProps) => {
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
        if (type === 'DOCUMENT' || title.includes('DOCUMENT')) return 1.5;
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
      } else if (type === 'DOCUMENT' || title.includes('DOCUMENT')) {
        label = report.title || 'Document';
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

  const effectiveActiveTabId = useMemo(() => {
    if (tabs.find((t) => t.id === activeTabId)) {
      return activeTabId;
    }
    return tabs[0]?.id || '';
  }, [tabs, activeTabId]);

  const selectedReport = useMemo(() => {
    if (!selectedGroup) return null;
    return selectedGroup.reports.find((r) => r.id === effectiveActiveTabId) || null;
  }, [selectedGroup, effectiveActiveTabId]);

  const isDocumentType = selectedReport?.transcript_type?.toUpperCase() === 'DOCUMENT';

  const [hasAutoFallbacked, setHasAutoFallbacked] = useState(false);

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

  // Document State
  const documentPath = useMemo(() => {
    if (selectedReport?.transcript_type?.toUpperCase() === 'DOCUMENT') {
      return selectedReport.document_url || '';
    }
    return '';
  }, [selectedReport]);

  const { data: documentData, isLoading: isDocumentLoading } =
    useTranscriptDocument(documentPath, !!documentPath && documentViewMode === 'pdf');

  const [playbackRate, setPlaybackRate] = useState(1);
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const selectedTranscriptId = useMemo(() => {
    if (!selectedReport?.id) return undefined;
    const transcriptId = Number(selectedReport.id);
    return Number.isFinite(transcriptId) ? transcriptId : undefined;
  }, [selectedReport?.id]);

  // Fetch only the active transcript's content so audio summaries do not wait
  // for every section in the whole quarter/year group.
  const {
    data: transcriptContentData,
    isLoading: isTranscriptContentLoading,
    isFetching: isTranscriptContentFetching,
  } = useTranscriptContent(
    ticker,
    selectedReport?.quarter || '',
    selectedReport?.year || 0,
    !!selectedGroup &&
    !!selectedReport &&
    (!isDocumentType || documentViewMode === 'summary'),
    selectedTranscriptId,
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
        isDocumentType
          ? 'Summary Details'
          : selectedReport?.title || 'Summary'
      );
    }
    return selectedReport?.summary || [];
  }, [transcriptContentData, selectedReport, isDocumentType]);

  const isSummaryContentLoading =
    isTranscriptContentLoading ||
    (isTranscriptContentFetching && (!transcriptContentData || transcriptContentData.length === 0));

  const isBlankOrPlaceholderSummary = useMemo(() => {
    if (summaryContent.length === 0) return true;

    return summaryContent.every((section) =>
      section.points.every((point) =>
        !point ||
        point.toLowerCase().includes('summary will upload soon') ||
        point.toLowerCase().includes('no transcript available') ||
        point.toLowerCase().includes('no content available')
      )
    );
  }, [summaryContent]);

  useEffect(() => {
    setHasAutoFallbacked(false);
  }, [selectedGroup?.id, selectedReport?.id]);

  useEffect(() => {
    if (
      isDocumentType &&
      documentViewMode === 'summary' &&
      !isSummaryContentLoading &&
      isBlankOrPlaceholderSummary &&
      !hasAutoFallbacked
    ) {
      onDocumentSummaryFallbackToPdf?.();
      setHasAutoFallbacked(true);
    }
  }, [
    documentViewMode,
    hasAutoFallbacked,
    isBlankOrPlaceholderSummary,
    isDocumentType,
    isSummaryContentLoading,
    onDocumentSummaryFallbackToPdf,
    selectedReport?.id,
  ]);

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
            {!hasGroups
              ? 'Transcripts will be available soon'
              : 'Select a quarterly report to view summary'}
          </Typography>
        </Box>
      </Box>
    );
  }

  // Determine view mode based on selected report
  // If Q&A, show TranscriptQA. Otherwise show SummaryContent.
  const isQnA =
    selectedReport?.transcript_type?.toUpperCase() === 'QNA' ||
    selectedReport?.title?.toUpperCase().includes('Q&A');
  const isPresentation =
    selectedReport?.transcript_type?.toUpperCase() === 'PRESENTATION' ||
    selectedReport?.title?.toUpperCase().includes('PRESENTATION');
  const showSummaryView = !isQnA;

  const showDocumentPdf = isDocumentType && documentViewMode === 'pdf';

  return (
    <Box sx={styles.container}>
      {!isDocumentType && (
        <Tabs
          activeTab={activeTabId}
          onTabClick={handleTabClick}
          tabs={tabs}
          rightContent={downloadButton}
        />
      )}

      {isPresentation && !isDocumentType && (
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

      {showDocumentPdf ? (
        <Box sx={{ flex: 1, width: '100%', height: '100%', borderRadius: 1, overflow: 'hidden' }}>
          {documentData?.pdf_url ? (
            <Box
              component="iframe"
              src={documentData.pdf_url}
              sx={{
                width: '100%',
                height: '100%',
                border: 'none',
                backgroundColor: 'white',
              }}
              title={selectedReport?.title || 'Document Viewer'}
            />
          ) : (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              {isDocumentLoading ? (
                <Typography color="textSecondary">Loading document...</Typography>
              ) : (
                <Typography color="error">Failed to load document PDF</Typography>
              )}
            </Box>
          )}
        </Box>
      ) : isDocumentType ? (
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
          <SummaryContent
            summary={summaryContent}
            isLoading={isSummaryContentLoading}
          />
        </div>
      ) : showSummaryView ? (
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
          <SummaryContent
            summary={summaryContent}
            isLoading={isSummaryContentLoading}
          />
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
