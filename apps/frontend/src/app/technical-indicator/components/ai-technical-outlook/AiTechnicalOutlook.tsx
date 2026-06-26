import { Box, CircularProgress, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiMinus, mdiTrendingDown, mdiTrendingUp } from '@mdi/js';
import { TechnicalAiOutlook } from '@ef-workspace/shared-utility';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useAiTechnicalOutlook } from '../../../../api-hooks/technical-indicator/useAiTechnicalOutlook';
import { TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { themeColors } from '../../../../theme/palette';
import { useAiTechnicalOutlookStyles } from './AiTechnicalOutlook.styles';

type AiTechnicalOutlookProps = {
  colorMode: TechnicalIndicatorColorMode;
};

type BiasDirection = 'up' | 'down' | 'neutral';

const parseJsonList = (value: unknown): string[] => {
  if (!value) return [];

  let parsed: unknown = value;
  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value);
    } catch {
      return value.trim() ? [value.trim()] : [];
    }
  }

  if (Array.isArray(parsed)) {
    return parsed
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        if (typeof item === 'number') return String(item);
        if (typeof item === 'object' && item !== null) {
          const record = item as Record<string, unknown>;
          const text =
            record.text ??
            record.description ??
            record.label ??
            record.value ??
            record.driver ??
            record.risk;
          return text != null ? String(text).trim() : '';
        }
        return '';
      })
      .filter(Boolean);
  }

  if (typeof parsed === 'object' && parsed !== null) {
    const record = parsed as Record<string, unknown>;
    const nested =
      record.items ??
      record.drivers ??
      record.risks ??
      record.values ??
      record.list;
    if (Array.isArray(nested)) {
      return parseJsonList(nested);
    }

    return Object.entries(record)
      .map(([key, entryValue]) => {
        const entryText =
          typeof entryValue === 'string' || typeof entryValue === 'number'
            ? String(entryValue).trim()
            : '';
        return entryText ? `${key}: ${entryText}` : key;
      })
      .filter(Boolean);
  }

  return [];
};

const getBiasDirection = (
  recommendedAction: string | null | undefined
): BiasDirection => {
  const action = (recommendedAction || '').toLowerCase();
  if (
    action.includes('buy') ||
    action.includes('long') ||
    action.includes('bull')
  ) {
    return 'up';
  }
  if (
    action.includes('sell') ||
    action.includes('short') ||
    action.includes('bear')
  ) {
    return 'down';
  }
  return 'neutral';
};

const formatPrice = (value: number | null | undefined): string | null => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return null;
  }
  return `$${Number(value).toFixed(2)}`;
};

const buildRecommendedActionDescription = (
  outlook: TechnicalAiOutlook
): string => {
  const parts: string[] = [];
  const stopLoss = formatPrice(outlook.stop_loss);
  const targetPrice = formatPrice(outlook.target_price);

  if (stopLoss) {
    parts.push(`with stop-loss at ${stopLoss}`);
  }
  if (targetPrice) {
    parts.push(`Target: ${targetPrice}`);
  }

  return parts.join('. ');
};

const getBiasIcon = (
  direction: BiasDirection
): { path: string; color: string } => {
  if (direction === 'up') {
    return { path: mdiTrendingUp, color: themeColors.green };
  }
  if (direction === 'down') {
    return { path: mdiTrendingDown, color: themeColors.red };
  }
  return { path: mdiMinus, color: themeColors.warning };
};

const AiTechnicalOutlook = ({ colorMode }: AiTechnicalOutlookProps) => {
  const styles = useAiTechnicalOutlookStyles(colorMode);
  const { stockId } = useStockFromTicker();
  const { data, isLoading, error } = useAiTechnicalOutlook(stockId, '1D');

  if (isLoading) {
    return (
      <Box sx={[styles.card, styles.stateCard]}>
        <Box sx={styles.cardHeader}>
          <Typography sx={styles.title}>AI Technical Outlook</Typography>
        </Box>
        <Box sx={styles.stateContent}>
          <CircularProgress size={28} sx={{ color: themeColors.lightBlue }} />
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={[styles.card, styles.stateCard]}>
        <Box sx={styles.cardHeader}>
          <Typography sx={styles.title}>AI Technical Outlook</Typography>
        </Box>
        <Box sx={styles.stateContent}>
          <Typography sx={styles.stateText}>
            Failed to load AI technical outlook
          </Typography>
        </Box>
      </Box>
    );
  }

  if (!data) {
    return (
      <Box sx={[styles.card, styles.stateCard]}>
        <Box sx={styles.cardHeader}>
          <Typography sx={styles.title}>AI Technical Outlook</Typography>
        </Box>
        <Box sx={styles.stateContent}>
          <Typography sx={styles.stateText}>
            No AI technical outlook available
          </Typography>
        </Box>
      </Box>
    );
  }

  const confidence = data.confidence_level ?? 0;
  const biasDirection = getBiasDirection(data.recommended_action);
  const biasIcon = getBiasIcon(biasDirection);
  const keyDrivers = parseJsonList(data.key_drivers);
  const riskVectors = parseJsonList(data.risk_vectors);
  const action = (data.recommended_action || 'HOLD').toUpperCase();
  const actionDescription = buildRecommendedActionDescription(data);

  return (
    <Box sx={styles.card}>
      <Box sx={styles.cardHeader}>
        <Typography sx={styles.title}>AI Technical Outlook</Typography>

        <Box sx={styles.confidenceHeader}>
          <Typography sx={styles.label}>Confidence Level</Typography>
          <Typography sx={styles.confidenceValue}>{confidence}%</Typography>
        </Box>
        <Box sx={styles.progressTrack}>
          <Box sx={styles.progressFill(confidence)} />
        </Box>
      </Box>

      <Box sx={styles.scrollBody}>
        <Box sx={styles.section}>
          <Box sx={styles.sectionHeader}>
            <Box sx={styles.sectionIcon(biasIcon.color)}>
              <Icon path={biasIcon.path} size={1} color={biasIcon.color} />
            </Box>
            <Typography sx={styles.label}>Technical Bias</Typography>
          </Box>
          <Typography sx={styles.bodyText}>
            {data.technical_bias?.trim() || 'No technical bias available.'}
          </Typography>
        </Box>

        <Box sx={styles.section}>
          <Box sx={styles.sectionHeader}>
            <Box sx={styles.sectionIcon('#00DDF2')}>O</Box>
            <Typography sx={styles.label}>Key Drivers</Typography>
          </Box>
          <Box component="ul" sx={styles.list}>
            {keyDrivers.length > 0 ? (
              keyDrivers.map((driver) => (
                <Box component="li" key={driver} sx={styles.listItem}>
                  <Box sx={styles.bullet} />
                  <span>{driver}</span>
                </Box>
              ))
            ) : (
              <Typography sx={styles.bodyText}>-</Typography>
            )}
          </Box>
        </Box>

        <Box sx={styles.section}>
          <Box sx={styles.sectionHeader}>
            <Box sx={styles.sectionIcon(themeColors.warning)}>!</Box>
            <Typography sx={styles.label}>Risk Vectors</Typography>
          </Box>
          <Box component="ul" sx={styles.list}>
            {riskVectors.length > 0 ? (
              riskVectors.map((risk) => (
                <Box component="li" key={risk} sx={styles.listItem}>
                  <Box sx={styles.bullet} />
                  <span>{risk}</span>
                </Box>
              ))
            ) : (
              <Typography sx={styles.bodyText}>-</Typography>
            )}
          </Box>
        </Box>
      </Box>

      <Box sx={styles.actionBox}>
        <Typography sx={styles.actionTitle}>Recommended Action</Typography>
        <Typography sx={styles.actionText}>
          <Box component="span" sx={styles.actionWord}>
            {action}
          </Box>
          {actionDescription ? ` ${actionDescription}` : ''}
        </Typography>
      </Box>
    </Box>
  );
};

export default AiTechnicalOutlook;
