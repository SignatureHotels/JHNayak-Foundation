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
  getSentimentTypographyStyles,
  getFlagTypographyStyles,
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

const CellRenderer = ({ cellType, value, node, api }: CellRendererProps) => {
  const theme = useTheme();

  // Calculate all necessary values upfront to avoid conditional hook calls
  const isSelected =
    cellType === 'checkbox' ? node?.isSelected() || false : false;
  // Convert priceValue to number, handling string values from API
  const priceValue = cellType === 'price' 
    ? (typeof value === 'string' ? parseFloat(value) : (value as number) ?? 0)
    : 0;
  const isPositive = cellType === 'price' ? priceValue > 0 : false;
  const sentimentValue = cellType === 'sentiment' ? (value as number) ?? 0 : 0;
  // For volume, convert number to display level
  const volumeValue =
    cellType === 'volume'
      ? getVolumeLevel(value as number | null | undefined)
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

    const typographyStyles = getSentimentTypographyStyles(theme);

    return (
      <Box sx={sentimentStyles.root}>
        <Box sx={sentimentStyles.sentimentBadge}>
          <Typography variant="body2" sx={typographyStyles}>
            {displayValue}
          </Typography>
        </Box>
      </Box>
    );
  }

  if (cellType === 'flag') {
    const flagValue = value as Flags;

    if (!flagValue) {
      return <Box sx={flagStyles.root} />;
    }

    const typographyStyles = getFlagTypographyStyles(
      theme,
      flagStyles.textOverflow as Record<string, unknown>
    );

    return (
      <Box sx={flagStyles.root}>
        <Tooltip
          title={flagValue}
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
            style: {
              maxWidth: 'min(400px, calc(100vw - 32px))',
            },
          }}
          slotProps={{
            tooltip: {
              sx: {
                backgroundColor: themeColors.black,
                color: themeColors.white,
                border: `1px solid ${themeColors.flagFill}`,
                fontSize: theme.typography.body2.fontSize,
                padding: theme.spacing(1, 1.5),
                maxWidth: 'min(400px, calc(100vw - 32px))',
                whiteSpace: 'normal',
                wordBreak: 'break-word',
                boxSizing: 'border-box',
              },
            },
            arrow: {
              sx: {
                color: themeColors.flagFill,
              },
            },
          }}
        >
          <Box sx={flagStyles.flagChip}>
            <Icon
              path={FlagIconMap[flagValue]}
              size={1}
              color={themeColors.flagFill}
            />
            <Typography variant="body2" sx={typographyStyles}>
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
