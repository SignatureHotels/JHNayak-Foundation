import { Box, Typography, useTheme, Tooltip } from '@mui/material';
import Icon from '@mdi/react';
import { mdiTrendingDown, mdiTrendingUp } from '@mdi/js';
import { ICellRendererParams } from 'ag-grid-community';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import {
  formatAmount,
} from '../../../../utils';
import {
  useCellRendererStyles,
  getTooltipPopperStyles,
  getSentimentTypographyStyles,
  getFlagTypographyStyles,
  getTooltipStyles,
  getTooltipArrowStyles,
} from './StocksGrid.styles';

const VOLUME_LEVELS = {
  Low: 'Low',
  Medium: 'Med',
  High: 'High',
} as const;

/**
 * Converts volume_30d number to 'Low' | 'Medium' | 'High'
 * Used for display formatting only
 */
const getVolumeLevel = (
  volume: number | null | undefined
): 'Low' | 'Medium' | 'High' => {
  if (volume === null || volume === undefined) {
    return 'Low';
  }
  // Adjust these thresholds based on your data distribution
  if (volume < 1000000) {
    return 'Low';
  } else if (volume < 10000000) {
    return 'Medium';
  } else {
    return 'High';
  }
};

type CellRendererType = 'price' | 'sentiment' | 'flag' | 'checkbox' | 'volume';

interface CellRendererProps
  extends ICellRendererParams<PortfolioStocksDetails> {
  cellType: CellRendererType;
}

import { useMemo } from 'react';
import { useStocksSentimentLatest } from '../../../../api-hooks/chatroom-listening/useStocksSentimentLatest';

const CellRenderer = ({ cellType, value, node, api, data }: CellRendererProps) => {
  const theme = useTheme();

  // Fetch latest sentiment reasons
  const stockId = data?.stock_id;
  const { data: sentimentLatestList } = useStocksSentimentLatest(stockId ?? 0);

  const sentimentLatest = useMemo(() => {
    return sentimentLatestList?.[0] || null;
  }, [sentimentLatestList]);

  // Override value if we have a sentiment reason
  let displayValueForProcessing = value;

  // Logic for Flag cell
  if (cellType === 'flag') {
    let sentimentReasons = sentimentLatest?.sentiment_reasons as any;

    // Parse if it's a string
    if (typeof sentimentReasons === 'string') {
      try {
        sentimentReasons = JSON.parse(sentimentReasons);
      } catch (e) {
        console.error('Failed to parse sentiment_reasons', e);
      }
    }

    if (sentimentReasons?.flag_keyword) {
      displayValueForProcessing = sentimentReasons.flag_keyword;
    } else if (sentimentReasons?.keywords && sentimentReasons.keywords.length > 0) {
      displayValueForProcessing = sentimentReasons.keywords[0];
    } else {
      displayValueForProcessing = ''; // Clear if no sentiment reason
    }
  }

  // Logic for Volume cell
  // Only use raw volume data, remove flag-based overrides
  if (cellType === 'volume') {
    if (data?.flag_description && data?.flag_type === 'Volume Spike') {
      displayValueForProcessing = data.flag_description;
    } else if (data?.volume_30d) {
      displayValueForProcessing = data.volume_30d;
    }
  }

  // Calculate all necessary values upfront to avoid conditional hook calls
  const isSelected =
    cellType === 'checkbox' ? node?.isSelected() || false : false;
  // Convert priceValue to number, handling string values from API
  const priceValue = cellType === 'price'
    ? (typeof value === 'string' ? parseFloat(value) : (value as number) ?? 0)
    : 0;
  const isPositive = cellType === 'price' ? priceValue > 0 : false;
  const sentimentValue = cellType === 'sentiment' ? (value as number) ?? 0 : 0;

  // For volume, use flag_description if available (e.g. "High", "Medium", "Low")
  // Otherwise fallback to volume_30d calculation
  // We use our overridden `displayValueForProcessing` here which might have been set in the override block
  // But wait, displayValueForProcessing was set from volume_30d. Let's fix the logic flow.

  // Logic for Volume cell
  if (cellType === 'volume') {
    if (data?.flag_description) {
      // Use the flag description directly (Medium, High, Low)
      displayValueForProcessing = data.flag_description;
    } else if (data?.volume_30d) {
      displayValueForProcessing = data.volume_30d;
    }
  }

  const volumeValue =
    cellType === 'volume'
      ? typeof displayValueForProcessing === 'string'
        ? displayValueForProcessing
        : getVolumeLevel(displayValueForProcessing as number | null | undefined)
      : 'Low';

  // Call hooks at the top level
  const checkboxStyles = useCellRendererStyles('checkbox', { isSelected }) as {
    root: Record<string, unknown>;
    checkboxBox: Record<string, unknown>;
    checkmark: Record<string, unknown>;
  };
  const priceStyles = useCellRendererStyles('price', { isPositive }) as {
    root: Record<string, unknown>;
    iconColor: string;
    textColor: 'greenText' | 'redText';
  };
  const sentimentStyles = useCellRendererStyles('sentiment', {
    sentimentValue: cellType === 'sentiment' ? sentimentValue : 0
  }) as {
    root: Record<string, unknown>;
    sentimentBadge: Record<string, unknown>;
  };
  const flagStyles = useCellRendererStyles('flag') as {
    root: Record<string, unknown>;
    flagChip: Record<string, unknown>;
    textOverflow: Record<string, unknown>;
  };
  const volumeStyles = useCellRendererStyles('volume', {
    value: volumeValue,
  }) as {
    root: Record<string, unknown>;
    text: Record<string, unknown>;
  };

  if (cellType === 'checkbox') {
    const handleClick = () => {
      if (node) {
        node.setSelected(!isSelected);
        if (api) {
          api.refreshCells({ rowNodes: [node] });
        }
      }
    };

    return (
      <Box sx={checkboxStyles.root} onClick={handleClick}>
        <Box sx={checkboxStyles.checkboxBox}>
          <Box sx={checkboxStyles.checkmark} />
        </Box>
      </Box>
    );
  }

  if (cellType === 'price') {
    // day_price_change_pct is already in percentage format from database (e.g., 3.94 = 3.94%)
    // Just add % sign - no conversion needed
    // Ensure priceValue is a valid number
    const numValue = typeof priceValue === 'number' && !isNaN(priceValue)
      ? priceValue
      : 0;
    // Format to 2 decimal places to match database precision, add + sign for positive values
    const formattedValue = `${numValue >= 0 ? '+' : ''}${numValue.toFixed(2)}%`;

    return (
      <Box sx={priceStyles.root}>
        <Icon
          path={isPositive ? mdiTrendingUp : mdiTrendingDown}
          size={1}
          color={priceStyles.iconColor}
        />
        <Typography
          variant="body1"
          color={isPositive ? priceStyles.textColor : '#FF5252'}
        >
          {formattedValue}
        </Typography>
      </Box>
    );
  }

  if (cellType === 'sentiment') {
    const formattedValue = formatAmount(sentimentValue, 2);
    const displayValue =
      sentimentValue >= 0 ? `+${formattedValue}` : formattedValue;

    return (
      <Box sx={sentimentStyles.root}>
        <Box sx={sentimentStyles.sentimentBadge}>
          <Typography
            variant="body2"
            component="span"
            sx={getSentimentTypographyStyles()}
          >
            {displayValue}
          </Typography>
        </Box>
      </Box>
    );
  }

  if (cellType === 'flag') {
    // Current displayed flag
    const flagValue = displayValueForProcessing as string;

    // Get all unique flags for tooltip from sentiment reasons
    let sentimentReasons = sentimentLatest?.sentiment_reasons as any;
    if (typeof sentimentReasons === 'string') {
      try {
        sentimentReasons = JSON.parse(sentimentReasons);
      } catch (e) {
        // ignore
      }
    }

    const keywords = sentimentReasons?.keywords || [];
    const tooltipContent = keywords.length > 0 ? keywords.join(', ') : (flagValue || '');

    if (!flagValue) {
      return <Box sx={flagStyles.root} />;
    }

    return (
      <Box sx={flagStyles.root}>
        <Tooltip
          title={tooltipContent}
          arrow
          placement="top"
          PopperProps={{
            modifiers: [
              {
                name: 'preventOverflow',
                enabled: true,
                options: {
                  boundary: 'clippingParents',
                  padding: 8,
                },
              },
              {
                name: 'flip',
                enabled: true,
                options: {
                  fallbackPlacements: [
                    'top-start',
                    'top-end',
                    'bottom',
                    'bottom-start',
                  ],
                },
              },
              {
                name: 'offset',
                enabled: true,
                options: {
                  offset: [0, 8],
                },
              },
            ],
            ...getTooltipPopperStyles(),
          }}
          slotProps={{
            tooltip: {
              sx: getTooltipStyles(theme) as any,
            },
            arrow: {
              sx: getTooltipArrowStyles(),
            },
          }}
        >
          <Box sx={flagStyles.flagChip}>
            <Typography
              variant="body2"
              component="span"
              sx={getFlagTypographyStyles(
                flagStyles.textOverflow as Record<string, unknown>
              )}
            >
              {flagValue}
            </Typography>
          </Box>
        </Tooltip>
      </Box>
    );
  }

  if (cellType === 'volume') {
    return (
      <Box sx={volumeStyles.root}>
        <Typography variant="body1" sx={volumeStyles.text}>
          {VOLUME_LEVELS[volumeValue as keyof typeof VOLUME_LEVELS] || volumeValue}
        </Typography>
      </Box>
    );
  }

  return null;
};

export default CellRenderer;
