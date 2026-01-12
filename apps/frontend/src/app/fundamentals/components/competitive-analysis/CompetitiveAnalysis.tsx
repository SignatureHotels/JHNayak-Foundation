import { Box, Typography, IconButton, Button } from '@mui/material';
import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import Icon from '@mdi/react';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { COMPONENT_ICONS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCompetitiveAnalysisStyles } from './CompetitiveAnalysis.styles';
import { useStocksDetails } from '../../../../api-hooks/insights/useStocksDetails';
import { useStocksFundamentalsAiAnalysis } from '../../../../api-hooks/fundamentals/useStocksFundamentalsAiAnalysis';

const CompetitiveAnalysis = () => {
  const styles = useCompetitiveAnalysisStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const { data: stockDetails } = useStocksDetails(ticker);
  const stockId = stockDetails?.stock_id || 0;
  const { data: aiAnalysisData } = useStocksFundamentalsAiAnalysis(stockId);

  const [showAll, setShowAll] = useState(false);

  // Filter and process API data
  const points = useMemo(() => {
    if (!aiAnalysisData || !Array.isArray(aiAnalysisData)) return [];

    // 1. Filter for 'Quality' or 'Competitive' type
    const qualityEntriesAll = aiAnalysisData.filter((item) => {
      const type = item.analysis_type?.toUpperCase() || '';
      return type.includes('QUALITY') || type.includes('COMPETITIVE');
    });

    if (qualityEntriesAll.length === 0) return [];

    // 2. Find latest timestamp for THIS type
    const timestamps = qualityEntriesAll
      .map((item) => (item.generated_at ? new Date(item.generated_at) : null))
      .filter((date): date is Date => date !== null && !isNaN(date.getTime()));

    const lastUpdated =
      timestamps.length > 0
        ? new Date(Math.max(...timestamps.map((d) => d.getTime())))
        : null;

    // 3. Filter for latest batch within this type
    let latestBatch = qualityEntriesAll;
    if (lastUpdated) {
      const BATCH_WINDOW_MS = 60 * 1000; // 1 minute window
      latestBatch = qualityEntriesAll.filter((item) => {
        if (!item.generated_at) return false;
        const itemDate = new Date(item.generated_at);
        return Math.abs(lastUpdated.getTime() - itemDate.getTime()) < BATCH_WINDOW_MS;
      });
    }

    // 4. Format points
    return latestBatch
      .map((item) => item.analysis_text || '')
      .filter((text) => text.trim() !== '');
  }, [aiAnalysisData]);

  const MAX_POINTS_TO_SHOW = 1;
  const hasMorePoints = points.length > MAX_POINTS_TO_SHOW;
  const displayedPoints = showAll ? points : points.slice(0, MAX_POINTS_TO_SHOW);

  const handleCopy = () => {
    const textToCopy = points.join('\n\n');
    navigator.clipboard.writeText(textToCopy).then(() => {
      // TODO: Show success notification
    });
  };

  // Helper to render markdown bold text
  const renderPointText = (point: string) => {
    const lines = point.split('\n');
    return lines.map((line, lineIndex) => {
      if (!line.trim()) return <br key={lineIndex} />;
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <Box key={lineIndex} component="span" display="block">
          {parts.map((part, partIndex) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <Typography
                  key={`${lineIndex}-${partIndex}`}
                  component="span"
                  variant="body1"
                  sx={styles.boldContentText}
                >
                  {part.slice(2, -2)}
                </Typography>
              );
            }
            return (
              <Typography
                key={`${lineIndex}-${partIndex}`}
                component="span"
                variant="body1" // Increased from body2 to match styles
                sx={styles.textContent}
              >
                {part}
              </Typography>
            );
          })}
        </Box>
      );
    });
  };

  return (
    <CardLayout variant="black" sx={styles.container}>
      <Box sx={styles.content}>

        <Box sx={styles.header}>
          <Typography variant="h5" sx={styles.title}>
            Quality Analysis
          </Typography>
          <IconButton onClick={handleCopy} sx={styles.copyButton} size="small">
            <Icon
              path={COMPONENT_ICONS.COPY}
              size={1}
              color={themeColors.white}
            />
          </IconButton>
        </Box>

        {points.length > 0 ? (
          <>
            <Box sx={styles.pointsList}>
              {displayedPoints.map((point, index) => (
                <Box key={index} sx={styles.pointItem}>
                  {renderPointText(point)}
                </Box>
              ))}
            </Box>
            {hasMorePoints && (
              <Box sx={styles.showMoreContainer}>
                <Button
                  variant="text"
                  size="small"
                  onClick={() => setShowAll(!showAll)}
                  sx={styles.showMoreButton}
                >
                  {showAll ? 'Show Less' : 'Show More'}
                </Button>
              </Box>
            )}
          </>
        ) : (
          <Typography variant="body2" sx={styles.textContent}>
            No competitive analysis available.
          </Typography>
        )}

        <Box sx={styles.footer}>
          <Typography variant="body2" sx={styles.aiGenerated}>
            Generated By AI
          </Typography>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default CompetitiveAnalysis;
