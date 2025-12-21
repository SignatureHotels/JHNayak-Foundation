import { Box, Typography, useTheme, Tooltip } from '@mui/material';
import Icon from '@mdi/react';
import { mdiTrendingDown, mdiTrendingUp } from '@mdi/js';
import { ICellRendererParams } from 'ag-grid-community';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import { Flags, FlagIconMap } from '../../utils/constants';
import {
  formatAmount,
} from '../../../../utils';
import { themeColors } from '../../../../theme/palette';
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
import { useStockFlags } from '../../../../api-hooks/portfolio/useStockFlags';

// ... imports remain the same

const CellRenderer = ({ cellType, value, node, api, data }: CellRendererProps) => {
  const theme = useTheme();

  // Fetch latest stock flags
  const stockId = data?.stock_id;
  const { data: flags } = useStockFlags(stockId ?? 0);

  const latestFlag = useMemo(() => {
    if (!flags || flags.length === 0) return null;
    return [...flags].sort((a, b) =>
      new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    )[0];
  }, [flags]);

  // Override value if we have a fresher flag
  let displayValueForProcessing = value;

  // Logic for Flag cell
  if (cellType === 'flag' && latestFlag?.flag_type) {
    displayValueForProcessing = latestFlag.flag_type;
  }

  // Logic for Volume cell
  if (cellType === 'volume' && latestFlag) {
    if (latestFlag.flag_type === 'Volume Spike' && latestFlag.flag_description) {
      displayValueForProcessing = latestFlag.flag_description;
    } else if (latestFlag.flag_type !== 'Volume Spike' && typeof value === 'string') {
      // If the latest flag is NOT Volume Spike, but the old value WAS a string (meaning it was previously a volume spike description),
      // we should arguably revert to the numeric volume_30d if available.
      // But `value` prop is already processed by ValueGetter in the parent. 
      // Accessing `data.volume_30d` is safer if we want to fallback to raw volume.
      // However, if the latest flag is NOT Volume Spike, maybe we shouldn't show the description?
      // User logic: "take data from stockFlags for the 30VOL and flag"
      // I will assume if there IS a latest flag, we prioritize it.
      // If latest flag is NOT 'Volume Spike', we fall back to `data.volume_30d`.
      if (data?.volume_30d) {
        displayValueForProcessing = data.volume_30d;
      }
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

  // For volume, convert number to display level, or use string value directly if provided (e.g. from flag_description)
  // We use our overridden `displayValueForProcessing` here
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
        <Typography variant="body1" color={priceStyles.textColor}>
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
    const flagValue = displayValueForProcessing as Flags;

    // Get all unique flags for tooltip
    // Filter out duplicates and ensure we have valid flags
    const uniqueFlags = Array.from(new Set(flags?.map(f => f.flag_type).filter(Boolean) || []));

    // Determine the tooltip content: either unique flags list or fallback to just current flag
    const tooltipContent = uniqueFlags.length > 0 ? uniqueFlags.join(', ') : (flagValue || '');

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
              sx: getTooltipStyles(theme),
            },
            arrow: {
              sx: getTooltipArrowStyles(),
            },
          }}
        >
          <Box sx={flagStyles.flagChip}>
            <Icon
              path={FlagIconMap[flagValue] || ''}
              size={1}
              color={themeColors.flagFill}
            />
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
    const displayValue = VOLUME_LEVELS[volumeValue] || volumeValue;

    return (
      <Box sx={volumeStyles.root}>
        <Typography variant="body1" sx={volumeStyles.text}>
          {displayValue}
        </Typography>
      </Box>
    );
  }

  return null;
};

export default CellRenderer;
